import { Outlet, Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut } from 'lucide-react'; // ไอคอน
import useAuthStore from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const CustomerLayout = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore(); // เรียก Store

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */} 
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */} 
            <Link to="/" className="text-2xl font-bold text-orange-500 flex items-center gap-2">
              FoodOrder 🍔
            </Link>

            {/* Right Menu */} 
            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-gray-100 rounded-full relative">
                <ShoppingCart className="w-6 h-6 text-gray-600" />
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">0</span>
              </button>

              {isAuthenticated && user ? (
                <div className="flex items-center gap-3">
                  <span className="text-gray-700 font-medium hidden md:block">
                    สวัสดี, {user.fullname || user.username}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    <LogOut size={18} /> <span className="hidden md:inline">ออก</span>
                  </button>
                </div>
              ) : (
                <Link to="/login" className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition">
                  <User size={18} /> เข้าสู่ระบบ
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content (หน้าที่เปลี่ยนไปเรื่อยๆ จะโผล่ตรงนี้) */} 
      <main className="max-w-7xl mx-auto py-6">
        <Outlet />
      </main>
    </div>
  );
};

export default CustomerLayout;