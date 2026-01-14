import axios from 'axios';

// ดึง URL จาก .env หรือใช้ค่า Default
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor สำหรับ Token (เผื่อใช้ในอนาคต)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 👇 บรรทัดนี้แหละที่หายไป! ทำให้จอขาว
export default api;