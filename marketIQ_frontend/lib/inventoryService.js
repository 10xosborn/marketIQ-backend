/**
 * Inventory Service
 */
import { fetchAPI } from './api';

export async function restock(data) {
  return fetchAPI('/inventory/restock', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getMovements(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/inventory/movements${query ? `?${query}` : ''}`, { method: 'GET' });
}

export async function getAlerts() {
  return fetchAPI('/inventory/alerts', { method: 'GET' });
}
