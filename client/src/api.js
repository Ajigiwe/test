const API_BASE = '/api';

function authHeader() {
  const token = localStorage.getItem('shopdemo_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...authHeader(), ...(options.headers || {}) },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Request failed');
  }
  return res.status === 204 ? null : res.json();
}

export function getProducts(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null && v !== '')
  ).toString();
  return request(`${API_BASE}/products${qs ? `?${qs}` : ''}`);
}

export function getCategories() {
  return request(`${API_BASE}/products/categories`);
}

export function getProduct(id) {
  return request(`${API_BASE}/products/${id}`);
}

export function getReviews(id) {
  return request(`${API_BASE}/products/${id}/reviews`);
}

export function addReview(id, payload) {
  return request(`${API_BASE}/products/${id}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function register(payload) {
  return request(`${API_BASE}/auth/register`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function login(payload) {
  return request(`${API_BASE}/auth/login`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function validateCoupon(code) {
  return request(`${API_BASE}/coupons/validate`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export function placeOrder(payload) {
  return request(`${API_BASE}/orders`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getOrders() {
  return request(`${API_BASE}/orders`);
}

export function getOrder(id) {
  return request(`${API_BASE}/orders/${id}`);
}
