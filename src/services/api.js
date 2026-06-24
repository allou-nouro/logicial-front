const BASE_URL = 'http://localhost:3001/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const err = new Error(errorData.error || `HTTP ${response.status}`);
    err.status = response.status;
    err.code = errorData.code;
    throw err;
  }

  return response.json();
}

export const api = {
  products: {
    getAll: (search, category) => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const qs = params.toString();
      return request(`/products${qs ? `?${qs}` : ''}`);
    },
    getById: (id) => request(`/products/${id}`),
    findByBarcode: (code) => request(`/products/barcode/${encodeURIComponent(code)}`),
    create: (data) => request('/products', { method: 'POST', body: data }),
    update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: data }),
    delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  },

  categories: {
    getAll: () => request('/categories'),
  },

  customers: {
    getAll: (search) => request(`/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    getById: (id) => request(`/customers/${id}`),
    getInvoices: (id) => request(`/customers/${id}/invoices`),
    create: (data) => request('/customers', { method: 'POST', body: data }),
    update: (id, data) => request(`/customers/${id}`, { method: 'PUT', body: data }),
  },

  invoices: {
    getAll: () => request('/invoices'),
    create: (data) => request('/invoices', { method: 'POST', body: data }),
  },

  debts: {
    getAll: () => request('/debts'),
    create: (data) => request('/debts', { method: 'POST', body: data }),
    pay: (id, amount) => request(`/debts/${id}/pay`, { method: 'PUT', body: { amount } }),
  },

  users: {
    getAll: () => request('/users'),
    login: (username, password) => request('/users/login', { method: 'POST', body: { username, password } }),
    create: (data) => request('/users', { method: 'POST', body: data }),
    update: (id, data) => request(`/users/${id}`, { method: 'PUT', body: data }),
    delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
    changePassword: (username, newPassword) =>
      request('/users/change-password', { method: 'POST', body: { username, newPassword } }),
  },

  dashboard: {
    getStats: () => request('/dashboard'),
  },

  settings: {
    getAll: () => request('/settings'),
    update: (data) => request('/settings', { method: 'PUT', body: data }),
  },

  suppliers: {
    getAll: (search) => request(`/suppliers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    getById: (id) => request(`/suppliers/${id}`),
    create: (data) => request('/suppliers', { method: 'POST', body: data }),
    update: (id, data) => request(`/suppliers/${id}`, { method: 'PUT', body: data }),
    delete: (id) => request(`/suppliers/${id}`, { method: 'DELETE' }),
  },
};
