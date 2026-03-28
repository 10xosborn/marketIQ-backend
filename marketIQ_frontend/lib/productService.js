/**
 * Product Service
 */
import { fetchAPI } from './api';

export async function getAllProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchAPI(`/products${query ? `?${query}` : ''}`, { method: 'GET' });
}

export async function getProductById(id) {
  return fetchAPI(`/products/${id}`, { method: 'GET' });
}

export async function createProduct(productData) {
  return fetchAPI('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
}

export async function updateProduct(id, productData) {
  return fetchAPI(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
}

export async function deleteProduct(id) {
  return fetchAPI(`/products/${id}`, { method: 'DELETE' });
}
