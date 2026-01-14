import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,   // เก็บข้อมูล user (id, username, role)
      token: null,  // เก็บ token ที่ได้จาก backend
      isAuthenticated: false,

      // ฟังก์ชันล็อกอิน (รับข้อมูลมาเก็บ)
      login: (userData, token) => set({ 
        user: userData, 
        token: token, 
        isAuthenticated: true 
      }),

      // ฟังก์ชันออกจากระบบ (ล้างข้อมูล)
      logout: () => {
        localStorage.removeItem('token'); // ลบ token ใน local storage หลัก
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage', // ชื่อ key ใน localStorage
    }
  )
);

export default useAuthStore;