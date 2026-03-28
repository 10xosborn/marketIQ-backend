/**
 * Authentication Service
 * 
 * Note: the backend uses Dummy Auth injection, so "login" and "register"
 * simply call the onboard endpoint. This keeps the frontend architecture
 * scalable and identical to a real system.
 */
import { fetchAPI } from './api';

export async function onboardUser(userData) {
  return fetchAPI('/users/onboard', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export async function getMe() {
  return fetchAPI('/users/me', {
    method: 'GET',
  });
}

// Emulated auth functions to expose to the frontend context
export async function login(credentials) {
  // We mimic a login by actually just onboarding/verifying the demo dummy user
  // You would replace this with '/auth/login' later
  return fetchAPI('/users/onboard', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function register(data) {
  return onboardUser(data);
}
