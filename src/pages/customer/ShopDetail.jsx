import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { shopService, menuService } from '../../services/endpoints';
import useCartStore from '../../store/useCartStore';
import { ShoppingCart, ArrowLeft, Star, MapPin, Phone } from 'lucide-react';

const ShopDetail = () => {
  const { id } = useParams(); // รับ id จาก URL
  const [shop, setShop] = useState(null);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // เรียกใช้ Store
  const addToCart = useCartStore((state) => state.addToCart);
  const cartItems = useCartStore((state) => state.cartItems);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      // 1. ดึงรายละเอียดร้าน
      const shopRes = await shopService.getById(id);
      
      // Handle โครงสร้างข้อมูลร้าน
      let shopData = shopRes.data;
      // บางที API getById อาจจะส่งมาเป็น Array ตัวเดียว หรือ Object เลย
      if (Array.isArray(shopData)) shopData = shopData[0]; 
      setShop(shopData);

      // 2. ดึงเมนูทั้งหมด แล้ว Filter เฉพาะของร้านนี้
      const menuRes = await menuService.getAll();
      let allMenus = menuRes.data;
      
      // Handle โครงสร้างข้อมูลเมนู
      if (menuRes.data.data) allMenus = menuRes.data.data;
      
      // กรองเอาเฉพาะที่มี restaurant_id ตรงกับ id ของหน้านี้
      // ต้องแปลงเป็น String/Number ให้แน่ใจว่าตรงกัน
      const shopMenus = allMenus.filter(m => String(m.restaurant_id) === String(id));
      setMenus(shopMenus);

      setLoading(false);
    } catch (error) {
      console.error("Error loading data:", error);
      setLoading(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-orange-500">กำลังเตรียมครัว... 🍳</div>;
  if (!shop) return <div className="p-10 text-center text-red-500">ไม่พบร้านค้านี้ ❌</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header ร้าน */}
      <div className="bg-white shadow-sm relative">
        <div className="h-48 md:h-64 bg-gray-200 w-full overflow-hidden">
             <img 
               src={`https://source.unsplash.com/1200x400/?restaurant,food&sig=${shop.restaurant_id}`} 
               alt={shop.restaurant_name}
               className="w-full h-full object-cover"
               onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200"; }}
             />
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/70 to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
          <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1">
               <Link to="/" className="inline-flex items-center text-gray-500 hover:text-orange-500 mb-2 text-sm">
                 <ArrowLeft size={16} className="mr-1" /> กลับหน้าหลัก
               </Link>
               <h1 className="text-3xl font-bold text-gray-800">{shop.restaurant_name}</h1>
               <p className="text-gray-500 mt-2">{shop.menu_description || "ร้านอาหารคุณภาพ พร้อมเสิร์ฟความอร่อย"}</p>
               
               <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
                 <span className="flex items-center gap-1"><MapPin size={16} className="text-orange-500"/> {shop.address || "ไม่ระบุที่อยู่"}</span>
                 <span className="flex items-center gap-1"><Phone size={16} className="text-green-500"/> {shop.phone || "ไม่ระบุเบอร์โทร"}</span>
                 <span className="flex items-center gap-1"><Star size={16} className="text-yellow-400 fill-yellow-400"/> 4.8 (แนะนำ)</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">เมนูอาหาร 🍛</h2>
        
        {menus.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
             <p className="text-gray-500">ร้านนี้ยังไม่มีเมนูอาหารในระบบ</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menus.map((menu) => (
              <div key={menu.menu_id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 overflow-hidden flex flex-col">
                <div className="h-48 bg-gray-100 overflow-hidden relative">
                   <img 
                      src={`https://source.unsplash.com/400x300/?food,dish&sig=${menu.menu_id}`} 
                      alt={menu.menu_name}
                      className="w-full h-full object-cover hover:scale-105 transition duration-500"
                      onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"; }}
                   />
                   <span className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded-md text-sm font-bold shadow-sm">
                     ฿{Number(menu.price).toLocaleString()}
                   </span>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-800 mb-1">{menu.menu_name}</h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">{menu.description || "ความอร่อยที่คุณต้องลอง"}</p>
                  
                  <button 
                    onClick={() => addToCart(menu, shop.restaurant_id)}
                    className="w-full bg-gray-900 text-white py-2.5 rounded-lg font-medium hover:bg-orange-500 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={18} /> ใส่ตะกร้า
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Cart Button (แสดงเมื่อมีของในตะกร้า) */}
      {cartItems.length > 0 && (
         <div className="fixed bottom-6 right-6 z-50 animate-bounce-slow">
           <Link to="/cart" className="bg-orange-600 text-white p-4 rounded-full shadow-2xl flex items-center gap-3 hover:bg-orange-700 transition transform hover:scale-110">
             <div className="relative">
               <ShoppingCart size={24} />
               <span className="absolute -top-2 -right-2 bg-white text-orange-600 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-orange-600">
                 {useCartStore.getState().getTotalItems()}
               </span>
             </div>
             <span className="font-bold pr-2">฿{useCartStore.getState().getTotalPrice().toLocaleString()}</span>
           </Link>
         </div>
      )}
    </div>
  );
};

export default ShopDetail;