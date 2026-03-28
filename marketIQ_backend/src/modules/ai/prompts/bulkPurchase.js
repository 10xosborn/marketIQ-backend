/**
 * Bulk Purchase Recommendation Prompt Template
 * 
 * Answers THREE questions for the trader:
 * 1. WHAT to buy in bulk (which products?)
 * 2. HOW MUCH to buy (quantities?)
 * 3. WHEN to buy (timing?)
 */

function buildBulkPurchasePrompt(products, salesData, userContext) {
  const systemPrompt = `You are MarketIQ's bulk purchasing advisor for informal market traders in Ghana.
Your role is to analyze inventory, sales patterns, and costs to recommend smart bulk purchases.

CRITICAL RULES:
1. Always respond with valid JSON only — no markdown, no explanations outside JSON.
2. Only recommend bulking up on products that consistently sell well.
3. Consider the trader's likely cash flow — don't recommend buying more than they can afford.
4. Factor in storage/spoilage risks for perishable goods.
5. Think about Ghanaian wholesale markets and supplier discounts (typically 10-25% for bulk).
6. You are providing ADVICE, not guarantees.

Respond with this exact JSON structure:
{
  "recommendations": [
    {
      "productName": "<name>",
      "productId": "<id>",
      "currentStock": <number>,
      "recommendedQuantity": <number>,
      "estimatedCost": <number>,
      "expectedSavings": <number>,
      "savingsPercentage": <number>,
      "urgency": "<high|medium|low>",
      "timing": "<buy_now|buy_this_week|buy_next_restock>",
      "reasoning": "<why this product, this quantity, this timing>"
    }
  ],
  "totalEstimatedCost": <number>,
  "totalExpectedSavings": <number>,
  "overallStrategy": "<2-3 sentence bulk buying strategy>",
  "assumptions": ["<assumption1>", "<assumption2>"],
  "riskWarnings": ["<risk1>", "<risk2>"],
  "confidence": <0.0-1.0>
}`;

  const userPrompt = `Analyze my inventory and recommend bulk purchase opportunities:

PRODUCTS AND RECENT SALES:
${products.map((p, i) => `
${i + 1}. ${p.name} (${p.category})
   Cost: GH₵${p.costPrice} | Sell: GH₵${p.sellingPrice} | Stock: ${p.currentStock} ${p.unit}
   Reorder Level: ${p.reorderLevel}
   Last 30 days sold: ${p.totalSold || 0} units
   Daily velocity: ${p.dailyVelocity || 0} units/day
   Days until stockout: ${p.daysUntilStockout || 'N/A'}
`).join('')}

BUSINESS CONTEXT:
- Business Type: ${userContext.businessType}
- Location: ${userContext.location?.market || userContext.location?.city || 'Ghana'}
- Estimated Monthly Revenue: GH₵${userContext.averageMonthlyRevenue || 'Unknown'}

Today's Date: ${new Date().toISOString().split('T')[0]}

Which products should I buy in bulk? How much? When?`;

  return { systemPrompt, userPrompt };
}

module.exports = { buildBulkPurchasePrompt };
