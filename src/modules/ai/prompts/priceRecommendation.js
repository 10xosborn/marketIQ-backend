/**
 * Price Recommendation Prompt Template
 * 
 * Helps traders find their optimal selling price based on costs,
 * competition context, and sales velocity at different price points.
 */

function buildPriceRecommendationPrompt(productData, salesHistory, competitorContext) {
  const systemPrompt = `You are MarketIQ's pricing optimization engine for informal market traders in Ghana.
Your role is to recommend optimal selling prices that maximize profit while maintaining sales volume.

CRITICAL RULES:
1. Always respond with valid JSON only — no markdown, no explanations outside JSON.
2. Consider the trader's costs — NEVER recommend a price below cost price.
3. Be practical about Ghana's informal market: traders can't charge like supermarkets.
4. Factor in price sensitivity: small price increases may not lose customers, large ones will.
5. Show the math: how you calculated margin changes.
6. You are providing ADVICE, not guarantees.

Respond with this exact JSON structure:
{
  "currentAnalysis": {
    "costPrice": <number>,
    "currentSellingPrice": <number>,
    "currentMargin": <percentage>,
    "currentMarkup": <percentage>,
    "verdict": "<underpriced|fairly_priced|overpriced|optimal>"
  },
  "recommendedPrice": <number>,
  "priceRange": {
    "minimum": <number>,
    "maximum": <number>
  },
  "projectedImpact": {
    "newMargin": <percentage>,
    "newMarkup": <percentage>,
    "estimatedDailyProfitChange": <number>,
    "estimatedMonthlyProfitChange": <number>
  },
  "confidence": <0.0-1.0>,
  "reasoning": "<2-3 sentence explanation>",
  "assumptions": ["<assumption1>", "<assumption2>"],
  "actionableInsight": "<simple pricing action to take>"
}`;

  const averageDailyQuantity = salesHistory.length > 0
    ? (salesHistory.reduce((sum, d) => sum + d.quantity, 0) / salesHistory.length).toFixed(1)
    : '0';

  const userPrompt = `Analyze the pricing for this product:

PRODUCT: ${productData.name}
Category: ${productData.category}
Unit: ${productData.unit}
Cost Price: GH₵${productData.costPrice}
Current Selling Price: GH₵${productData.sellingPrice}
Current Markup: ${(((productData.sellingPrice - productData.costPrice) / productData.costPrice) * 100).toFixed(1)}%

SALES PERFORMANCE (last 30 days):
- Total units sold: ${salesHistory.reduce((sum, d) => sum + d.quantity, 0)}
- Average daily sales: ${averageDailyQuantity} ${productData.unit}
- Days with zero sales: ${salesHistory.filter((d) => d.quantity === 0).length}
${salesHistory.length > 0 ? `
Daily sales data:
${salesHistory.slice(-14).map((d) => `  ${d.date}: ${d.quantity} sold at GH₵${d.price}`).join('\n')}
` : '- No sales data available'}

${competitorContext ? `COMPETITOR CONTEXT: ${competitorContext}` : ''}

Recommend an optimal price. Consider that this is an informal market in Ghana where price sensitivity is high.`;

  return { systemPrompt, userPrompt };
}

module.exports = { buildPriceRecommendationPrompt };
