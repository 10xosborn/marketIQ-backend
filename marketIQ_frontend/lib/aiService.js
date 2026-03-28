/**
 * AI Service
 */
import { fetchAPI } from './api';

export async function getDemandPrediction(productId) {
  return fetchAPI('/ai/demand-prediction', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  });
}

export async function getPriceRecommendation(productId) {
  return fetchAPI('/ai/price-recommendation', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  });
}

export async function getBulkPurchaseRecommendation() {
  return fetchAPI('/ai/bulk-purchase', { method: 'POST' });
}

export async function getBusinessReport(periodDays = 30) {
  return fetchAPI('/ai/business-report', {
    method: 'POST',
    body: JSON.stringify({ periodDays }),
  });
}

export async function getRecommendations(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/ai/recommendations${query ? `?${query}` : ''}`, { method: 'GET' });
}
