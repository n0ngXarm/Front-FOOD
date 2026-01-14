import api from './api';

export const shopService = {
  getAll: () => api.get('/restaurants'),
  getById: (id) => api.get(`/restaurants/${id}`),
};

export const menuService = {
  getAll: () => api.get('/menus'),
  getById: (id) => api.get(`/menus/${id}`),
  create: (data) => api.post('/menus', data),       // ✨ เพิ่มเมนู
  update: (id, data) => api.put(`/menus/${id}`, data), // ✨ แก้เมนู
  delete: (id) => api.delete(`/menus/${id}`),       // ✨ ลบเมนู
};

export const orderService = {
  create: (data) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  updateStatus: (id, status) => api.put(`/orders/${id}`, { order_status: status }), // ✨ เปลี่ยนสถานะ
};

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
};