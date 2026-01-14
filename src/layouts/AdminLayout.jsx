import { Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Store, Coffee, LogOut } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { useEffect } from 'react';

const AdminLayout = () => {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();

  // ป้องกันคนที่ไม่ใช่ Admin แอบเข้า
  useEffect(() => {
    if (!user || user.status !== 'admin') {
      alert("คุณไม่มีสิทธิ์เข้าถึงหน้านี้!");
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-orange-500 flex items-center gap-2">
            Admin Panel 🛡️
          </h1>
          <p className="text-slate-400 text-xs mt-1">จัดการระบบร้านอาหาร</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/admin/dashboard" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition">
            <LayoutDashboard size={20} /> ภาพรวม (Orders)
          </Link>
          <Link to="/admin/shops" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition">
            <Store size={20} /> จัดการร้านค้า
          </Link>
          <Link to="/admin/menus" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition">
            <Coffee size={20} /> จัดการเมนู
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 w-full rounded-lg hover:bg-red-600 text-slate-300 hover:text-white transition"
          >
            <LogOut size={20} /> ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;