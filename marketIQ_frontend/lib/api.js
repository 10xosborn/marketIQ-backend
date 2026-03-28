/**
 * Core API Service Layer
 * 
 * Handles all fetch calls to the backend. Automatically attaches headers,
 * deals with JSON/FormData payload differences, and enforces consistent
 * global error catching.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function fetchAPI(endpoint, options = {}) {
  const { isFormData, ...customOptions } = options;

  const defaultHeaders = {};

  // Attach token if exists (matching the Dummy Injection strategy of the backend)
  // Even though it's a dummy token on the backend, we practice good flow.
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  // If NOT sending FormData, set Content-Type to JSON
  if (!isFormData) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const config = {
    ...customOptions,
    headers: {
      ...defaultHeaders,
      ...customOptions.headers,
    },
  };

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, config);
    
    // Parse response body if possible
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text(); // fallback for non-json
    }

    if (!response.ok) {
      // Handle 401 globally
      if (response.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        window.location.href = '/login';
      }

      // Backend returns `{ success: false, error: { message, code, details } }`
      const errorMessage = data?.error?.message || response.statusText;
      const errorObj = new Error(errorMessage);
      errorObj.status = response.status;
      errorObj.details = data?.error?.details || [];
      throw errorObj;
    }

    // Backend returns `{ success: true, data: { ... }, message: "...", meta: { ... } }`
    // For paginated responses, meta contains { pagination: { page, total, totalPages } }
    if (data.meta) {
      return { data: data.data, meta: data.meta };
    }
    return data.data;

  } catch (error) {
    // If it's a TypeError (Network, CORS), throw a standardized message
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    }
    throw error;
  }
}
