/**
 * Sale Service
 */
import { fetchAPI } from './api';

export async function recordSale(saleData) {
  return fetchAPI('/sales', {
    method: 'POST',
    body: JSON.stringify(saleData),
  });
}

export async function getDailySummary(date) {
  const query = date ? `?date=${date}` : '';
  return fetchAPI(`/sales/daily-summary${query}`, { method: 'GET' });
}

export async function getAllSales(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/sales${query ? `?${query}` : ''}`, { method: 'GET' });
}

export async function getSaleById(id) {
  return fetchAPI(`/sales/${id}`, { method: 'GET' });
}
