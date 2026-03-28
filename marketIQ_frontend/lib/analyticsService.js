/**
 * Analytics Service
 */
import { fetchAPI } from './api';

export async function getDashboard(period = '30d') {
  return fetchAPI(`/analytics/dashboard?period=${period}`, { method: 'GET' });
}

export async function getProfitLoss(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/analytics/profit-loss${query ? `?${query}` : ''}`, { method: 'GET' });
}

export async function getTrends(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/analytics/trends${query ? `?${query}` : ''}`, { method: 'GET' });
}

export async function getTopProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/analytics/top-products${query ? `?${query}` : ''}`, { method: 'GET' });
}
