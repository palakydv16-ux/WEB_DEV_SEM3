const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'seven_auth_token';

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('blob:')) return path;
  if (path.startsWith('/uploads/') && /^https?:\/\//i.test(API_BASE)) {
    const origin = API_BASE.replace(/\/api\/?$/, '');
    return `${origin}${path}`;
  }
  return path;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the SÉVÉN server. Please ensure the backend API is running on port 5000.'
    );
  }

  const rawText = await res.text().catch(() => '');
  let data = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const fallbackMessage =
      res.status >= 500
        ? `Unable to connect to the backend service (HTTP ${res.status}). Please ensure the backend server is running on port 5000.`
        : `Unable to complete request (HTTP ${res.status}).`;
    const error = new Error(data.error || data.message || fallbackMessage);
    error.status = res.status;
    error.code = data.code;
    throw error;
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  // Products
  getProducts: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.category && params.category !== 'All') searchParams.set('category', params.category);
    if (params.concern && params.concern !== 'All') searchParams.set('concern', params.concern);
    if (params.priceRange && params.priceRange !== 'All')
      searchParams.set('priceRange', params.priceRange);
    if (params.search) searchParams.set('search', params.search);
    if (params.sort) searchParams.set('sort', params.sort);
    const qs = searchParams.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (slug) => request(`/products/${encodeURIComponent(slug)}`),

  // Auth & Profile
  getAuthConfig: () => request('/auth/config'),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  googleLogin: (credential) =>
    request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
  forgotPassword: (email) =>
    request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  savePhone: (phone) =>
    request('/auth/phone', { method: 'PUT', body: JSON.stringify({ phone }) }),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  uploadProfilePhoto: async (file) => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}/auth/profile/photo`, {
      method: 'POST',
      headers: {
        'Content-Type': file.type,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: file,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || 'Unable to upload profile photo.');
      error.status = res.status;
      throw error;
    }
    return data;
  },
  removeProfilePhoto: () => request('/auth/profile/photo', { method: 'DELETE' }),
  changePassword: (payload) =>
    request('/auth/password', { method: 'PUT', body: JSON.stringify(payload) }),

  // Cart (authenticated)
  getCart: () => request('/cart'),
  addToCart: (productId, quantity = 1) =>
    request('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateCartItem: (productId, quantity) =>
    request(`/cart/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  removeCartItem: (productId) =>
    request(`/cart/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
  clearCart: () => request('/cart/clear', { method: 'POST' }),

  // Orders (authenticated)
  placeOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => request('/orders/my'),
  getOrder: (orderId) => request(`/orders/${encodeURIComponent(orderId)}`),

  // Contact & Newsletter
  sendContact: (payload) =>
    request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  getNewsletterStatus: () => request('/newsletter/status'),
  subscribeNewsletter: () =>
    request('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({}) }),
  accountUnsubscribeNewsletter: () =>
    request('/newsletter/account-unsubscribe', { method: 'POST', body: JSON.stringify({}) }),
  verifyNewsletter: (token) =>
    request('/newsletter/verify', { method: 'POST', body: JSON.stringify({ token }) }),
  verifyUnsubscribe: (token) =>
    request(`/newsletter/unsubscribe/verify?token=${encodeURIComponent(token)}`),
  confirmUnsubscribe: (token) =>
    request('/newsletter/unsubscribe', { method: 'POST', body: JSON.stringify({ token }) }),

  // Admin
  adminGetProducts: () => request('/admin/products'),
  adminUpdateProduct: (id, payload) =>
    request(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminGetOrders: (params = {}) => {
    const sp = new URLSearchParams();
    if (params.search) sp.set('search', params.search);
    if (params.status && params.status !== 'All') sp.set('status', params.status);
    const qs = sp.toString();
    return request(`/admin/orders${qs ? `?${qs}` : ''}`);
  },
  adminUpdateOrder: (orderId, payload) =>
    request(`/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminGetCustomers: (search = '') => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/admin/customers${qs}`);
  },
  adminGetCustomerOrders: (customerId) =>
    request(`/admin/customers/${encodeURIComponent(customerId)}/orders`),
  adminGetMessages: () => request('/admin/messages'),
  adminUpdateMessageStatus: (id, status) =>
    request(`/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminGetSubscribers: (search = '') => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/admin/newsletter${qs}`);
  },
};
