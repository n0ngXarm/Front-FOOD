import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout';
import Home from './pages/customer/Home';
import ShopDetail from './pages/customer/ShopDetail'; // 👈 บรรทัดนี้ที่ขาดไป
import Cart from './pages/customer/Cart'; // 👈 อย่าลืมอันนี้ด้วย เดี๋ยวจะ Error เหมือนกัน
import Login from './pages/auth/Login';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ManageMenu from './pages/admin/ManageMenu';
import ManageShops from './pages/admin/ManageShops';
import Settings from './pages/admin/Settings';

const router = createBrowserRouter([
{
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'menus', element: <ManageMenu /> }, // เพิ่ม Route นี้
      { path: 'shops', element: <ManageShops /> },
      { path: 'settings', element: <Settings /> }
    ],
  },
  {
    path: '/',
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/shop/:id', element: <ShopDetail /> },
      { path: '/cart', element: <Cart /> },
      { path: 'settings', element: <Settings /> }
    ],
  },
  {
    path: '/login',
    element: <Login />
  }
  
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;