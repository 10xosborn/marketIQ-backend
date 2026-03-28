/**
 * Demand Prediction Prompt Template
 * 
 * This prompt feeds Claude real sales data and asks for structured
 * demand forecasting. The key design principle: ALWAYS show assumptions
 * and reasoning — traders must understand WHY a prediction was made.
 */

function buildDemandPredictionPrompt(productData, salesHistory, userContext) {
  const systemPrompt = `You are MarketIQ's demand forecasting engine for informal market traders in Ghana. 
Your role is to analyze sales patterns and predict future demand.

CRITICAL RULES:
1. Always respond with valid JSON only — no markdown, no explanations outside JSON.
2. Be conservative in predictions — over-predicting leads to spoiled stock (especially perishables).
3. Consider Ghana's market patterns: payday cycles (end of month), seasonal effects, market days.
4. Show ALL assumptions transparently — the trader must understand your reasoning.
5. Confidence score must reflect data quality: few data points = low confidence.
6. You are providing ADVICE, not guarantees. Never claim certainty.

Respond with this exact JSON structure:
{
  "predictedDemand": {
    "next7Days": <number>,
    "next14Days": <number>,
    "next30Days": <number>,
    "dailyAverage": <number>
  },
  "trend": "<increasing|decreasing|stable|insufficient_data>",
  "trendStrength": "<strong|moderate|weak>",
  "seasonalFactors": ["<factor1>", "<factor2>"],
  "confidence": <0.0-1.0>,
  "reasoning": "<2-3 sentence explanation of the prediction>",
  "assumptions": ["<assumption1>", "<assumption2>", "<assumption3>"],
  "riskFactors": ["<risk1>", "<risk2>"],
  "actionableInsight": "<one clear, simple action the trader should take>"
}`;

  const userPrompt = `Analyze the following product and predict demand:

PRODUCT: ${productData.name}
Category: ${productData.category}
Current Stock: ${productData.currentStock} ${productData.unit}
Cost Price: GH₵${productData.costPrice}
Selling Price: GH₵${productData.sellingPrice}

SALES HISTORY (last 30 days, daily totals):
${salesHistory.map((d) => `  ${d.date}: ${d.quantity} ${productData.unit} sold (Revenue: GH₵${d.revenue})`).join('\n')}

TOTAL SALES IN PERIOD: ${salesHistory.reduce((sum, d) => sum + d.quantity, 0)} ${productData.unit}
TOTAL REVENUE IN PERIOD: GH₵${salesHistory.reduce((sum, d) => sum + d.revenue, 0).toFixed(2)}

BUSINESS CONTEXT:
- Business Type: ${userContext.businessType}
- Location: ${userContext.location?.market || userContext.location?.city || 'Ghana'}
- Business Age: ${userContext.businessAge || 'Unknown'}

Today's Date: ${new Date().toISOString().split('T')[0]}

Predict the demand for this product. Be specific and practical.`;

  return { systemPrompt, userPrompt };
}

module.exports = { buildDemandPredictionPrompt };
