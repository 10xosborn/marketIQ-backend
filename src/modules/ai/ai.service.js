/**
 * AI Service — Claude API Integration Layer
 * 
 * This is the CORE DIFFERENTIATOR of MarketIQ. It bridges the gap between
 * raw sales data and actionable business intelligence using Claude's reasoning.
 * 
 * Architecture:
 * 1. Gather data (MongoDB aggregation pipelines)
 * 2. Build context-rich prompts (prompt templates)
 * 3. Call Claude API (with retry + timeout)  
 * 4. Parse structured JSON response
 * 5. Cache result (prevent redundant API calls)
 * 6. Store in DB (for history + audit)
 * 7. Fallback to statistical calculations if AI unavailable
 */
const Anthropic = require('@anthropic-ai/sdk').default;
const { config } = require('../../config/index');
const logger = require('../../config/logger');
const Sale = require('../../models/Sale');
const Product = require('../../models/Product');
const User = require('../../models/User');
const AIRecommendation = require('../../models/AIRecommendation');
const BusinessReport = require('../../models/BusinessReport');
const aiCache = require('./ai.cache');
const { AIServiceError, NotFoundError } = require('../../errors');
const {
  calculateSalesVelocity,
  estimateDaysUntilStockout,
  simpleMovingAverage,
  calculateMarkup,
} = require('../../utils/calculations');

const { buildDemandPredictionPrompt } = require('./prompts/demandPrediction');
const { buildPriceRecommendationPrompt } = require('./prompts/priceRecommendation');
const { buildBulkPurchasePrompt } = require('./prompts/bulkPurchase');
const { buildBusinessReportPrompt } = require('./prompts/businessReport');

// Initialize Claude client (lazy — only if API key exists)
let anthropic = null;
function getClaudeClient() {
  if (!anthropic && config.ai.isAvailable) {
    anthropic = new Anthropic({ apiKey: config.ai.apiKey });
  }
  return anthropic;
}

// TTL values for different recommendation types
const TTL = {
  demand_prediction: 24 * 60 * 60 * 1000,    // 24 hours
  price_recommendation: 12 * 60 * 60 * 1000,  // 12 hours
  bulk_purchase: 24 * 60 * 60 * 1000,          // 24 hours
  business_report: 7 * 24 * 60 * 60 * 1000,    // 7 days
};

class AIService {
  /**
   * Call Claude API with structured system + user prompts.
   * Returns parsed JSON from Claude's response.
   */
  async _callClaude(systemPrompt, userPrompt) {
    const client = getClaudeClient();
    if (!client) {
      throw new AIServiceError('Claude AI is not configured. Add ANTHROPIC_API_KEY to .env');
    }

    try {
      logger.info('Calling Claude API', { model: config.ai.model });

      const message = await client.messages.create({
        model: config.ai.model,
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });

      const responseText = message.content[0]?.text;
      if (!responseText) {
        throw new AIServiceError('Empty response from Claude');
      }

      // Parse JSON — Claude sometimes wraps in ```json blocks despite instructions
      const cleanedText = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedText);

      logger.info('Claude API response parsed successfully', {
        usage: message.usage,
      });

      return parsed;
    } catch (error) {
      if (error instanceof AIServiceError) throw error;

      if (error instanceof SyntaxError) {
        logger.error('Failed to parse Claude response as JSON', {
          error: error.message,
        });
        throw new AIServiceError('AI response could not be processed. Please try again.');
      }

      logger.error('Claude API call failed', {
        error: error.message,
        status: error.status,
      });
      throw new AIServiceError(`AI service error: ${error.message}`);
    }
  }

  /**
   * Get sales history for a product (daily aggregates for last N days).
   */
  async _getSalesHistory(userId, productId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const sales = await Sale.aggregate([
      {
        $match: {
          userId,
          productId,
          saleDate: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$saleDate' },
          },
          quantity: { $sum: '$quantity' },
          revenue: { $sum: '$totalRevenue' },
          profit: { $sum: '$profit' },
          price: { $avg: '$unitSellingPrice' },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          quantity: 1,
          revenue: { $round: ['$revenue', 2] },
          profit: { $round: ['$profit', 2] },
          price: { $round: ['$price', 2] },
          _id: 0,
        },
      },
    ]);

    return sales;
  }

  // ═══════════════════════════════════════════════════════════
  // 6A. DEMAND PREDICTION ENGINE
  // ═══════════════════════════════════════════════════════════

  async getDemandPrediction(userId, productId) {
    const cacheKey = aiCache.key(userId, 'demand_prediction', productId);

    // Check cache first
    const cached = aiCache.get(cacheKey);
    if (cached) {
      logger.debug('Demand prediction served from cache', { productId });
      return cached;
    }

    // Gather data
    const product = await Product.findOne({ _id: productId, userId, isActive: true });
    if (!product) throw new NotFoundError('Product');

    const user = await User.findById(userId);
    const salesHistory = await this._getSalesHistory(userId, product._id, 30);

    // Try Claude first, fallback to statistical if unavailable
    let recommendation;
    let source = 'claude';

    if (config.ai.isAvailable) {
      try {
        const { systemPrompt, userPrompt } = buildDemandPredictionPrompt(
          product.toObject(),
          salesHistory,
          user?.toObject() || {}
        );
        recommendation = await this._callClaude(systemPrompt, userPrompt);
      } catch (error) {
        logger.warn('Claude unavailable for demand prediction, using fallback', {
          error: error.message,
        });
        recommendation = this._fallbackDemandPrediction(product, salesHistory);
        source = 'fallback';
      }
    } else {
      recommendation = this._fallbackDemandPrediction(product, salesHistory);
      source = 'fallback';
    }

    // Store recommendation
    const saved = await AIRecommendation.create({
      userId,
      productId: product._id,
      type: 'demand_prediction',
      recommendation,
      confidence: recommendation.confidence || 0.5,
      reasoning: recommendation.reasoning || '',
      assumptions: recommendation.assumptions || [],
      source,
      expiresAt: new Date(Date.now() + TTL.demand_prediction),
    });

    const result = {
      ...saved.toObject(),
      product: { name: product.name, category: product.category },
    };

    // Cache result
    aiCache.set(cacheKey, result, TTL.demand_prediction);

    return result;
  }

  /**
   * Fallback demand prediction using simple moving averages.
   * Used when Claude API is unavailable.
   */
  _fallbackDemandPrediction(product, salesHistory) {
    const quantities = salesHistory.map((d) => d.quantity);
    const totalSold = quantities.reduce((sum, q) => sum + q, 0);
    const dailyAverage = salesHistory.length > 0
      ? parseFloat((totalSold / salesHistory.length).toFixed(2))
      : 0;

    const sma = simpleMovingAverage(quantities, 7);
    const trend = sma.length >= 2
      ? sma[sma.length - 1] > sma[0] ? 'increasing' : sma[sma.length - 1] < sma[0] ? 'decreasing' : 'stable'
      : 'insufficient_data';

    return {
      predictedDemand: {
        next7Days: Math.ceil(dailyAverage * 7),
        next14Days: Math.ceil(dailyAverage * 14),
        next30Days: Math.ceil(dailyAverage * 30),
        dailyAverage,
      },
      trend,
      trendStrength: 'weak',
      seasonalFactors: [],
      confidence: Math.min(salesHistory.length / 30, 0.6), // Max 0.6 for fallback
      reasoning: `Based on simple moving average of ${salesHistory.length} days of sales data. Average daily sales: ${dailyAverage} ${product.unit}.`,
      assumptions: [
        'Assumes past sales patterns continue unchanged',
        'Does not account for seasonal or market factors',
        'Confidence is limited due to statistical-only analysis',
      ],
      riskFactors: ['This prediction uses basic statistics without AI analysis'],
      actionableInsight: dailyAverage > 0
        ? `You sell about ${dailyAverage} ${product.unit} per day. Stock at least ${Math.ceil(dailyAverage * 14)} units for 2 weeks.`
        : 'No recent sales data. Consider adjusting price or promoting this product.',
    };
  }

  // ═══════════════════════════════════════════════════════════
  // PRICE RECOMMENDATION ENGINE
  // ═══════════════════════════════════════════════════════════

  async getPriceRecommendation(userId, productId) {
    const cacheKey = aiCache.key(userId, 'price_recommendation', productId);

    const cached = aiCache.get(cacheKey);
    if (cached) return cached;

    const product = await Product.findOne({ _id: productId, userId, isActive: true });
    if (!product) throw new NotFoundError('Product');

    const salesHistory = await this._getSalesHistory(userId, product._id, 30);

    let recommendation;
    let source = 'claude';

    if (config.ai.isAvailable) {
      try {
        const { systemPrompt, userPrompt } = buildPriceRecommendationPrompt(
          product.toObject(),
          salesHistory
        );
        recommendation = await this._callClaude(systemPrompt, userPrompt);
      } catch (error) {
        logger.warn('Claude unavailable for price recommendation, using fallback');
        recommendation = this._fallbackPriceRecommendation(product, salesHistory);
        source = 'fallback';
      }
    } else {
      recommendation = this._fallbackPriceRecommendation(product, salesHistory);
      source = 'fallback';
    }

    const saved = await AIRecommendation.create({
      userId,
      productId: product._id,
      type: 'price_recommendation',
      recommendation,
      confidence: recommendation.confidence || 0.5,
      reasoning: recommendation.reasoning || '',
      assumptions: recommendation.assumptions || [],
      source,
      expiresAt: new Date(Date.now() + TTL.price_recommendation),
    });

    const result = {
      ...saved.toObject(),
      product: { name: product.name, category: product.category },
    };

    aiCache.set(cacheKey, result, TTL.price_recommendation);
    return result;
  }

  _fallbackPriceRecommendation(product, salesHistory) {
    const currentMarkup = calculateMarkup(product.costPrice, product.sellingPrice);
    const margin = ((product.sellingPrice - product.costPrice) / product.sellingPrice) * 100;

    // Simple heuristic: if markup < 20%, suggest increase. If > 100%, might be overpriced.
    let verdict = 'fairly_priced';
    let recommendedPrice = product.sellingPrice;

    if (currentMarkup < 20) {
      verdict = 'underpriced';
      recommendedPrice = parseFloat((product.costPrice * 1.3).toFixed(2)); // Target 30% markup
    } else if (currentMarkup > 100) {
      verdict = 'overpriced';
      recommendedPrice = parseFloat((product.costPrice * 1.6).toFixed(2)); // Target 60% markup
    }

    return {
      currentAnalysis: {
        costPrice: product.costPrice,
        currentSellingPrice: product.sellingPrice,
        currentMargin: parseFloat(margin.toFixed(2)),
        currentMarkup,
        verdict,
      },
      recommendedPrice,
      priceRange: {
        minimum: parseFloat((product.costPrice * 1.15).toFixed(2)),
        maximum: parseFloat((product.costPrice * 2.0).toFixed(2)),
      },
      projectedImpact: {
        newMargin: parseFloat((((recommendedPrice - product.costPrice) / recommendedPrice) * 100).toFixed(2)),
        newMarkup: calculateMarkup(product.costPrice, recommendedPrice),
        estimatedDailyProfitChange: 0,
        estimatedMonthlyProfitChange: 0,
      },
      confidence: 0.4,
      reasoning: `Based on cost-plus analysis. Current markup is ${currentMarkup}%. ${verdict === 'underpriced' ? 'Consider raising prices to improve margins.' : verdict === 'overpriced' ? 'Price may be too high for the market.' : 'Current pricing appears reasonable.'}`,
      assumptions: [
        'Uses simple cost-plus analysis without AI',
        'Does not account for local market competition',
        'Recommendation based on general markup guidelines',
      ],
      actionableInsight: verdict === 'underpriced'
        ? `Your markup of ${currentMarkup}% is low. Try raising to GH₵${recommendedPrice} (30% markup).`
        : `Your pricing looks ${verdict}. Current margin: ${margin.toFixed(1)}%.`,
    };
  }

  // ═══════════════════════════════════════════════════════════
  // 6B. BULK PURCHASE RECOMMENDATION ENGINE
  // ═══════════════════════════════════════════════════════════

  async getBulkPurchaseRecommendation(userId) {
    const cacheKey = aiCache.key(userId, 'bulk_purchase');

    const cached = aiCache.get(cacheKey);
    if (cached) return cached;

    const user = await User.findById(userId);
    const products = await Product.find({ userId, isActive: true }).lean();

    if (products.length === 0) {
      return {
        recommendations: [],
        message: 'No products found. Add products first to get bulk purchase recommendations.',
      };
    }

    // Enrich products with sales data
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const enrichedProducts = await Promise.all(
      products.map(async (product) => {
        const salesAgg = await Sale.aggregate([
          {
            $match: {
              productId: product._id,
              saleDate: { $gte: thirtyDaysAgo },
            },
          },
          {
            $group: {
              _id: null,
              totalSold: { $sum: '$quantity' },
            },
          },
        ]);

        const totalSold = salesAgg[0]?.totalSold || 0;
        const dailyVelocity = calculateSalesVelocity(totalSold, 30);
        const daysUntilStockout = estimateDaysUntilStockout(product.currentStock, dailyVelocity);

        return {
          ...product,
          totalSold,
          dailyVelocity,
          daysUntilStockout,
        };
      })
    );

    let recommendation;
    let source = 'claude';

    if (config.ai.isAvailable) {
      try {
        const { systemPrompt, userPrompt } = buildBulkPurchasePrompt(
          enrichedProducts,
          null,
          user?.toObject() || {}
        );
        recommendation = await this._callClaude(systemPrompt, userPrompt);
      } catch (error) {
        logger.warn('Claude unavailable for bulk purchase, using fallback');
        recommendation = this._fallbackBulkPurchase(enrichedProducts);
        source = 'fallback';
      }
    } else {
      recommendation = this._fallbackBulkPurchase(enrichedProducts);
      source = 'fallback';
    }

    const saved = await AIRecommendation.create({
      userId,
      type: 'bulk_purchase',
      recommendation,
      confidence: recommendation.confidence || 0.5,
      reasoning: recommendation.overallStrategy || '',
      assumptions: recommendation.assumptions || [],
      source,
      expiresAt: new Date(Date.now() + TTL.bulk_purchase),
    });

    aiCache.set(cacheKey, saved.toObject(), TTL.bulk_purchase);
    return saved.toObject();
  }

  _fallbackBulkPurchase(products) {
    // Recommend restocking products that are selling fast and running low
    const recommendations = products
      .filter((p) => p.dailyVelocity > 0 && p.daysUntilStockout !== null && p.daysUntilStockout <= 14)
      .sort((a, b) => (a.daysUntilStockout || 999) - (b.daysUntilStockout || 999))
      .slice(0, 5)
      .map((p) => {
        const restockQty = Math.ceil(p.dailyVelocity * 21) - p.currentStock; // 3 weeks supply
        return {
          productName: p.name,
          productId: p._id.toString(),
          currentStock: p.currentStock,
          recommendedQuantity: Math.max(restockQty, 0),
          estimatedCost: parseFloat((Math.max(restockQty, 0) * p.costPrice).toFixed(2)),
          expectedSavings: parseFloat((Math.max(restockQty, 0) * p.costPrice * 0.1).toFixed(2)),
          savingsPercentage: 10,
          urgency: p.daysUntilStockout <= 3 ? 'high' : p.daysUntilStockout <= 7 ? 'medium' : 'low',
          timing: p.daysUntilStockout <= 3 ? 'buy_now' : 'buy_this_week',
          reasoning: `Selling ${p.dailyVelocity} per day with ${p.daysUntilStockout} days of stock left.`,
        };
      });

    const totalCost = recommendations.reduce((sum, r) => sum + r.estimatedCost, 0);

    return {
      recommendations,
      totalEstimatedCost: parseFloat(totalCost.toFixed(2)),
      totalExpectedSavings: parseFloat((totalCost * 0.1).toFixed(2)),
      overallStrategy: 'Focus on restocking fast-selling items before they run out. Buying in larger quantities may get you 10-15% supplier discounts.',
      assumptions: [
        'Bulk discount estimated at 10% (verify with your supplier)',
        'Based on average sales velocity over last 30 days',
        'This is a basic statistical recommendation without AI analysis',
      ],
      riskWarnings: [
        'Check perishability before buying large quantities',
        'Verify current supplier prices before purchasing',
      ],
      confidence: 0.4,
    };
  }

  // ═══════════════════════════════════════════════════════════
  // BUSINESS CREDIBILITY REPORT
  // ═══════════════════════════════════════════════════════════

  async generateBusinessReport(userId, periodDays = 30) {
    const user = await User.findById(userId);
    if (!user) throw new NotFoundError('User');

    const now = new Date();
    const periodStart = new Date(now);
    periodStart.setDate(periodStart.getDate() - periodDays);
    const previousStart = new Date(periodStart);
    previousStart.setDate(previousStart.getDate() - periodDays);

    // Gather metrics for current period
    const currentMetrics = await this._getReportMetrics(userId, periodStart, now);
    const previousMetrics = await this._getReportMetrics(userId, previousStart, periodStart);

    // Revenue growth
    const revenueGrowth = previousMetrics.totalRevenue > 0
      ? ((currentMetrics.totalRevenue - previousMetrics.totalRevenue) / previousMetrics.totalRevenue) * 100
      : null;

    const metrics = {
      ...currentMetrics,
      revenueGrowth,
    };

    // Get top products
    const topProducts = await Sale.aggregate([
      { $match: { userId, saleDate: { $gte: periodStart, $lte: now } } },
      {
        $group: {
          _id: '$productId',
          totalRevenue: { $sum: '$totalRevenue' },
          totalProfit: { $sum: '$profit' },
          unitsSold: { $sum: '$quantity' },
        },
      },
      { $sort: { totalProfit: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          productId: '$_id',
          name: '$product.name',
          totalRevenue: { $round: ['$totalRevenue', 2] },
          totalProfit: { $round: ['$totalProfit', 2] },
          unitsSold: 1,
          _id: 0,
        },
      },
    ]);

    // Get recent trends  
    const trends = await Sale.aggregate([
      { $match: { userId, saleDate: { $gte: periodStart } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$saleDate' } },
          value: { $sum: '$totalRevenue' },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', value: { $round: ['$value', 2] }, _id: 0 } },
    ]);

    const recentTrends = trends.slice(-7);

    // Get slow-moving products
    const slowMovingProducts = await this._getSlowMovingProducts(userId, periodStart);

    let aiInsights = '';
    let loanReadinessScore = null;
    let loanReadinessFactors = [];
    let source = 'fallback';

    if (config.ai.isAvailable) {
      try {
        const { systemPrompt, userPrompt } = buildBusinessReportPrompt(
          metrics,
          user.toObject(),
          topProducts,
          recentTrends
        );
        const aiResponse = await this._callClaude(systemPrompt, userPrompt);

        aiInsights = aiResponse.businessNarrative || '';
        loanReadinessScore = aiResponse.loanReadinessScore || null;
        loanReadinessFactors = (aiResponse.factors || []).map((f) => ({
          factor: f.factor,
          score: f.score,
          description: f.description,
        }));
        source = 'claude';
      } catch (error) {
        logger.warn('Claude unavailable for business report, using fallback');
        const fallback = this._fallbackBusinessScore(metrics);
        loanReadinessScore = fallback.score;
        loanReadinessFactors = fallback.factors;
        aiInsights = fallback.narrative;
      }
    } else {
      const fallback = this._fallbackBusinessScore(metrics);
      loanReadinessScore = fallback.score;
      loanReadinessFactors = fallback.factors;
      aiInsights = fallback.narrative;
    }

    // Save report
    const report = await BusinessReport.create({
      userId,
      reportPeriod: { start: periodStart, end: now },
      metrics: {
        totalRevenue: metrics.totalRevenue,
        totalCost: metrics.totalCost,
        grossProfit: metrics.grossProfit,
        profitMargin: metrics.profitMargin,
        totalTransactions: metrics.totalTransactions,
        averageDailyRevenue: metrics.averageDailyRevenue,
        averageTransactionValue: metrics.averageTransactionValue,
        revenueGrowth,
      },
      topProducts,
      slowMovingProducts,
      aiInsights,
      loanReadinessScore,
      loanReadinessFactors,
      source,
    });

    return report;
  }

  async _getReportMetrics(userId, start, end) {
    const result = await Sale.aggregate([
      { $match: { userId, saleDate: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalRevenue' },
          totalCost: { $sum: '$totalCost' },
          grossProfit: { $sum: '$profit' },
          totalTransactions: { $sum: 1 },
          avgTransactionValue: { $avg: '$totalRevenue' },
        },
      },
    ]);

    const data = result[0] || {
      totalRevenue: 0,
      totalCost: 0,
      grossProfit: 0,
      totalTransactions: 0,
      avgTransactionValue: 0,
    };

    const days = Math.max((end - start) / (1000 * 60 * 60 * 24), 1);

    return {
      totalRevenue: parseFloat(data.totalRevenue.toFixed(2)),
      totalCost: parseFloat(data.totalCost.toFixed(2)),
      grossProfit: parseFloat(data.grossProfit.toFixed(2)),
      profitMargin: data.totalRevenue > 0
        ? parseFloat(((data.grossProfit / data.totalRevenue) * 100).toFixed(2))
        : 0,
      totalTransactions: data.totalTransactions,
      averageDailyRevenue: parseFloat((data.totalRevenue / days).toFixed(2)),
      averageTransactionValue: parseFloat((data.avgTransactionValue || 0).toFixed(2)),
    };
  }

  async _getSlowMovingProducts(userId, since) {
    const products = await Product.find({ userId, isActive: true }).lean();
    const slow = [];

    for (const product of products) {
      const lastSale = await Sale.findOne({
        userId,
        productId: product._id,
      }).sort({ saleDate: -1 });

      const daysSinceLastSale = lastSale
        ? Math.floor((new Date() - lastSale.saleDate) / (1000 * 60 * 60 * 24))
        : 999;

      if (daysSinceLastSale > 14 && product.currentStock > 0) {
        slow.push({
          productId: product._id,
          name: product.name,
          currentStock: product.currentStock,
          daysSinceLastSale,
        });
      }
    }

    return slow.sort((a, b) => b.daysSinceLastSale - a.daysSinceLastSale).slice(0, 5);
  }

  _fallbackBusinessScore(metrics) {
    let score = 0;
    const factors = [];

    // Factor 1: Revenue consistency (0-30 points)
    const revenueScore = Math.min(metrics.totalRevenue / 100, 30);
    factors.push({
      factor: 'Revenue Level',
      score: Math.round(revenueScore / 30 * 100),
      description: `Monthly revenue of GH₵${metrics.totalRevenue.toFixed(2)}.`,
    });
    score += revenueScore;

    // Factor 2: Profit margin (0-25 points)
    const marginScore = Math.min(metrics.profitMargin / 2, 25);
    factors.push({
      factor: 'Profit Margin',
      score: Math.round(marginScore / 25 * 100),
      description: `Profit margin of ${metrics.profitMargin.toFixed(1)}%.`,
    });
    score += marginScore;

    // Factor 3: Transaction volume (0-25 points)
    const txScore = Math.min(metrics.totalTransactions / 4, 25);
    factors.push({
      factor: 'Transaction Volume',
      score: Math.round(txScore / 25 * 100),
      description: `${metrics.totalTransactions} transactions in the period.`,
    });
    score += txScore;

    // Factor 4: Growth (0-20 points)
    const growthScore = metrics.revenueGrowth !== null && metrics.revenueGrowth > 0
      ? Math.min(metrics.revenueGrowth / 5, 20)
      : 0;
    factors.push({
      factor: 'Revenue Growth',
      score: Math.round(growthScore / 20 * 100),
      description: metrics.revenueGrowth !== null
        ? `Revenue growth of ${metrics.revenueGrowth.toFixed(1)}% vs. previous period.`
        : 'No previous period data for comparison.',
    });
    score += growthScore;

    score = Math.min(Math.round(score), 100);

    const narrative = `This business has generated GH₵${metrics.totalRevenue.toFixed(2)} in revenue with a ${metrics.profitMargin.toFixed(1)}% profit margin. ${score >= 60 ? 'The business shows consistent financial activity suitable for microfinance consideration.' : 'More consistent trading history is needed to strengthen the loan application.'}`;

    return { score, factors, narrative };
  }

  // ═══════════════════════════════════════════════════════════
  // LIST PAST RECOMMENDATIONS
  // ═══════════════════════════════════════════════════════════

  async getRecommendations(userId, query) {
    const { type, limit = '10' } = query;
    const filter = { userId };
    if (type) filter.type = type;

    const recommendations = await AIRecommendation.find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(parseInt(limit, 10), 50))
      .populate('productId', 'name category')
      .lean();

    return recommendations;
  }
}

module.exports = new AIService();
