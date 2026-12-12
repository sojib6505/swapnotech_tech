const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getAuthToken() {
  return localStorage.getItem('swapnotech_admin_token') || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('swapnotech_admin_token', token);
  } else {
    localStorage.removeItem('swapnotech_admin_token');
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Public
  getCategories: () => request('/categories'),
  getPortfolio: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const query = qs.toString();
    return request(`/portfolio${query ? `?${query}` : ''}`);
  },
  getPortfolioBySlug: (slug) => request(`/portfolio/${encodeURIComponent(slug)}`),

  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => request('/auth/me'),

  // Admin
  getAdminStats: () => request('/admin/portfolio/stats'),
  getAdminPortfolio: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const query = qs.toString();
    return request(`/admin/portfolio${query ? `?${query}` : ''}`);
  },
  getAdminProjectById: (id) => request(`/admin/portfolio/${id}`),
  createProject: (payload) =>
    request('/admin/portfolio', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProject: (id, payload) =>
    request(`/admin/portfolio/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateProjectStatus: (id, status) =>
    request(`/admin/portfolio/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteProject: (id) =>
    request(`/admin/portfolio/${id}`, {
      method: 'DELETE',
    }),
  createCategory: (payload) =>
    request('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCategory: (id, payload) =>
    request(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteCategory: (id) =>
    request(`/admin/categories/${id}`, {
      method: 'DELETE',
    }),
  uploadImages: (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    return request('/admin/upload', {
      method: 'POST',
      body: formData,
    });
  },
};
