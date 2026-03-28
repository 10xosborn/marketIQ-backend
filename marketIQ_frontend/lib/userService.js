/**
 * User Settings Service
 */
import { fetchAPI } from './api';

export async function getProfile() {
  return fetchAPI('/users/me', {
    method: 'GET',
  });
}

export async function updateProfile(data) {
  return fetchAPI('/users/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
