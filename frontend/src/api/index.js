import request from '../utils/request'

export const authApi = {
  login: (data) => request.post('/auth/login', data),
  register: (data) => request.post('/auth/register', data),
}

export const userApi = {
  getMe: () => request.get('/users/me'),
  updateMe: (data) => request.put('/users/me', data),
  updatePassword: (data) => request.put('/users/me/password', data),
  list: (params) => request.get('/users', { params }),
  create: (data) => request.post('/users', data),
  update: (id, data) => request.put(`/users/${id}`, data),
  delete: (id) => request.delete(`/users/${id}`),
}

export const categoryApi = {
  list: (params) => request.get('/categories', { params }),
  listActive: () => request.get('/categories/active'),
  get: (id) => request.get(`/categories/${id}`),
  create: (data) => request.post('/categories', data),
  update: (id, data) => request.put(`/categories/${id}`, data),
  delete: (id) => request.delete(`/categories/${id}`),
}

export const flowerApi = {
  list: (params) => request.get('/flowers', { params }),
  listActive: () => request.get('/flowers/active'),
  get: (id) => request.get(`/flowers/${id}`),
  create: (data) => request.post('/flowers', data),
  update: (id, data) => request.put(`/flowers/${id}`, data),
  delete: (id) => request.delete(`/flowers/${id}`),
}

export const customerApi = {
  list: (params) => request.get('/customers', { params }),
  listAll: () => request.get('/customers/all'),
  get: (id) => request.get(`/customers/${id}`),
  create: (data) => request.post('/customers', data),
  update: (id, data) => request.put(`/customers/${id}`, data),
  delete: (id) => request.delete(`/customers/${id}`),
}

export const orderApi = {
  list: (params) => request.get('/orders', { params }),
  get: (id) => request.get(`/orders/${id}`),
  create: (data) => request.post('/orders', data),
  updateStatus: (id, status) => request.put(`/orders/${id}/status`, { status }),
  delete: (id) => request.delete(`/orders/${id}`),
}

export const dashboardApi = {
  getStats: () => request.get('/dashboard/stats'),
}
