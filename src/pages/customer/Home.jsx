import { useEffect, useState } from 'react';
import { shopService } from '../../services/endpoints';
import { Link } from 'react-router-dom';

const Home = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchShops();
  }, []);

  const fetchShops = async () => {
    try {
      const response = await shopService.getAll();
      console.log("🔥 Data from DB:", response.data); 

      // ดึงข้อมูลออกมา (รองรับทั้งแบบ Array ตรงๆ และแบบมี key ห่อ)
      let data = response.data;
      if (response.data.data) data = response.data.data;
      else if (response.data.restaurants) data = response.data.restaurants;

      if (Array.isArray(data)) {
        setShops(data);
      } else {
        setError("Format ข้อมูลไม่ถูกต้อง");
      }
      setLoading(false);
    } catch (err) {
      console.error("Error:", err);
      setError("เชื่อมต่อ Server ไม่ได้");
      setLoading(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-orange-500">กำลังโหลดข้อมูลร้านค้า... ⏳</div>;
  if (error) return <div className="p-10 text-center text-red-500">{error} ❌</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        ร้านอาหารทั้งหมด 🥘 <span className="text-sm font-normal text-gray-500">({shops.length} ร้าน)</span>
      </h1>
      
      {shops.length === 0 ? (
        <div className="text-center text-gray-400 py-10">ยังไม่มีร้านค้าในระบบ</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shops.map((shop) => (
            <Link 
              to={`/shop/${shop.restaurant_id}`} // ✅ ใช้ restaurant_id
              key={shop.restaurant_id} 
              className="group"
            >
              <div className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden h-full flex flex-col">
                
                {/* ส่วนรูปภาพ (เนื่องจากไม่มี DB ใช้รูปสุ่มตาม ID แทน) */}
                <div className="h-48 overflow-hidden relative bg-gray-100">
                   <img 
                     src={`https://source.unsplash.com/400x300/?restaurant,food&sig=${shop.restaurant_id}`}
                     alt={shop.restaurant_name} 
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                     onError={(e) => { 
                       e.target.onerror = null; 
                       e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"; // รูปสำรองถ้าโหลดไม่ได้
                     }}
                   />
                   <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-orange-600 shadow-sm">
                      {shop.phone ? `📞 ${shop.phone}` : 'เปิดบริการ'}
                   </div>
                </div>
                
                {/* ส่วนเนื้อหา */}
                <div className="p-4 flex flex-col flex-grow">
                  <h2 className="text-xl font-bold text-gray-800 group-hover:text-orange-500 transition-colors mb-2">
                    {shop.restaurant_name} {/* ✅ ใช้ restaurant_name */}
                  </h2>
                  
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">
                    {shop.menu_description || shop.address || "พร้อมเสิร์ฟความอร่อยถึงมือคุณ"} {/* ✅ ใช้ menu_description หรือ address */}
                  </p>
                  
                  <div className="border-t pt-3 flex justify-between items-center text-sm">
                    <span className="text-gray-400 flex items-center gap-1">
                      📍 {shop.address ? shop.address.substring(0, 15) + '...' : 'ใกล้คุณ'}
                    </span>
                    <span className="text-orange-500 font-semibold bg-orange-50 px-3 py-1 rounded-full group-hover:bg-orange-500 group-hover:text-white transition-colors">
                      ดูเมนู
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;