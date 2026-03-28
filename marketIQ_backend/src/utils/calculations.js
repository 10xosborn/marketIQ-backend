/**
 * Business Calculation Utilities
 * 
 * WHY centralize calculations? These formulas are the heart of MarketIQ.
 * Having them in one place ensures consistency between real-time profit
 * display, historical analytics, and AI-generated recommendations.
 * 
 * Every calculation shows its formula as comments — this is critical
 * for the "show assumptions transparently" requirement.
 */

/**
 * Calculate profit/loss for a single transaction
 * @param {number} quantity - Units sold
 * @param {number} costPrice - Cost per unit (what the trader paid)
 * @param {number} sellingPrice - Selling price per unit
 * @returns {{ totalRevenue, totalCost, profit, profitMargin, isProfit }}
 */
function calculateProfitLoss(quantity, costPrice, sellingPrice) {
  const totalRevenue = quantity * sellingPrice;
  const totalCost = quantity * costPrice;
  const profit = totalRevenue - totalCost;
  // Profit margin: what percentage of revenue is profit
  // Formula: (profit / revenue) × 100
  const profitMargin = totalRevenue > 0
    ? parseFloat(((profit / totalRevenue) * 100).toFixed(2))
    : 0;

  return {
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalCost: parseFloat(totalCost.toFixed(2)),
    profit: parseFloat(profit.toFixed(2)),
    profitMargin,
    isProfit: profit > 0,
  };
}

/**
 * Calculate sales velocity — how fast a product sells per day.
 * Used for restock prediction timing.
 * 
 * @param {number} totalQuantitySold - Total units sold in period
 * @param {number} periodDays - Number of days in the period
 * @returns {number} Average units sold per day
 */
function calculateSalesVelocity(totalQuantitySold, periodDays) {
  if (periodDays <= 0) return 0;
  return parseFloat((totalQuantitySold / periodDays).toFixed(2));
}

/**
 * Estimate days until stockout based on current stock and sales velocity.
 * 
 * @param {number} currentStock - Current inventory quantity
 * @param {number} dailyVelocity - Average units sold per day
 * @returns {number|null} Estimated days until stock runs out (null if no sales)
 */
function estimateDaysUntilStockout(currentStock, dailyVelocity) {
  if (dailyVelocity <= 0) return null; // Product hasn't been selling
  return Math.floor(currentStock / dailyVelocity);
}

/**
 * Calculate simple moving average for trend analysis.
 * Used as fallback when Claude AI is unavailable.
 * 
 * @param {number[]} values - Array of values (e.g., daily sales)
 * @param {number} period - Window size for the moving average
 * @returns {number[]} Array of moving average values
 */
function simpleMovingAverage(values, period = 7) {
  if (values.length < period) return values;

  const result = [];
  for (let i = period - 1; i < values.length; i++) {
    const window = values.slice(i - period + 1, i + 1);
    const avg = window.reduce((sum, val) => sum + val, 0) / period;
    result.push(parseFloat(avg.toFixed(2)));
  }
  return result;
}

/**
 * Calculate markup percentage
 * Formula: ((sellingPrice - costPrice) / costPrice) × 100
 */
function calculateMarkup(costPrice, sellingPrice) {
  if (costPrice <= 0) return 0;
  return parseFloat((((sellingPrice - costPrice) / costPrice) * 100).toFixed(2));
}

/**
 * Determine restock urgency level based on days until stockout
 */
function getRestockUrgency(daysUntilStockout, reorderLevel, currentStock) {
  if (currentStock <= 0) return 'critical';
  if (currentStock <= reorderLevel) return 'high';
  if (daysUntilStockout !== null && daysUntilStockout <= 3) return 'high';
  if (daysUntilStockout !== null && daysUntilStockout <= 7) return 'medium';
  return 'low';
}

module.exports = {
  calculateProfitLoss,
  calculateSalesVelocity,
  estimateDaysUntilStockout,
  simpleMovingAverage,
  calculateMarkup,
  getRestockUrgency,
};
