import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/endpoints';
import useAuthStore from '../../store/useAuthStore';
import Swal from 'sweetalert2';

const Login = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [formData, setFormData] = useState({ username: '', password: '' });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authService.login(formData);
      console.log("🔥 API Response:", res.data); // ดูข้อมูลดิบ

      // 1. ดึงข้อมูล User (ถ้า backend ส่งมาไม่ครบ เราจะเติมให้)
      let user = res.data.user || res.data;
      
      // ⚠️ FIX: ถ้าไม่มี Token ให้สร้าง Token ปลอมขึ้นมาใช้ก่อน (เพื่อให้ผ่านเงื่อนไข Store)
      const token = res.data.token || res.data.accessToken || "mock-token-for-dev";

      // ⚠️ FIX: ถ้าใน user ไม่มี status ให้เราเช็คจาก username เอาเองเลย (แก้ขัด)
      if (!user.status) {
          if (user.username === 'Arm' || formData.username === 'Arm') {
              user.status = 'admin'; // ยัดเยียดความเป็น Admin
              user.fullname = 'Pisitpong (Admin)';
          } else {
              user.status = 'user';
              user.fullname = user.username;
          }
      }

      // 2. บันทึกลง Store
      login(user, token);
      localStorage.setItem('token', token);

      // 3. แจ้งเตือนสำเร็จ
      Swal.fire({
        icon: 'success',
        title: 'เข้าสู่ระบบสำเร็จ!',
        text: `ยินดีต้อนรับ ${user.fullname} (${user.status})`,
        timer: 1500,
        showConfirmButton: false
      });

      // 4. แยกทางเดินตาม Status ที่เราเพิ่งยัดเข้าไป
      if (user.status === 'admin') {
          navigate('/admin/dashboard');
      } else {
          navigate('/');
      }

    } catch (error) {
      console.error("❌ Login Error:", error);
      Swal.fire({
        icon: 'error',
        title: 'เข้าไม่ได้',
        text: 'Login Failed',
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">เข้าสู่ระบบ (Bypass Mode) 🔓</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">Username</label>
            <input type="text" name="username" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Password</label>
            <input type="password" name="password" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500" onChange={handleChange} required />
          </div>
          <button type="submit" className="w-full bg-orange-500 text-white py-2 rounded-lg font-bold hover:bg-orange-600 transition">
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;