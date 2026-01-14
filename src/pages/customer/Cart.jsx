import { Link, useNavigate } from 'react-router-dom';
import useCartStore from '../../store/useCartStore';
import useAuthStore from '../../store/useAuthStore';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag } from 'lucide-react';
import { orderService } from '../../services/endpoints';
import Swal from 'sweetalert2';

const Cart = () => {
  const navigate = useNavigate();
  // ดึง user จาก Auth Store
  const { user, isAuthenticated } = useAuthStore(); 
  // ดึง functions จาก Cart Store
  const { cartItems, currentShopId, addToCart, decreaseQuantity, removeFromCart, clearCart, getTotalPrice } = useCartStore();

  const handleCheckout = async () => {
    // 1. เช็คว่า Login หรือยัง?
    if (!isAuthenticated || !user) {
      Swal.fire({
        icon: 'warning',
        title: 'กรุณาเข้าสู่ระบบ',
        text: 'คุณต้องล็อกอินก่อนทำการสั่งซื้อ',
        confirmButtonText: 'ไปหน้า Login'
      }).then((result) => {
        if (result.isConfirmed) navigate('/login');
      });
      return;
    }

    // 2. ถามยืนยันยอดเงิน
    const confirm = await Swal.fire({
      title: 'ยืนยันการสั่งซื้อ?',
      text: `ยอดรวมทั้งหมด ฿${getTotalPrice().toLocaleString()}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#f97316' // สีส้ม
    });

    if (!confirm.isConfirmed) return;

    try {
      // 3. เตรียมข้อมูลส่ง Backend (วนลูปตามจำนวนสินค้า)
const orderPromises = cartItems.map((item) => {
        const payload = {
          customer_id: Number(user.id),
          restaurant_id: Number(currentShopId),
          menu_id: Number(item.menu_id),
          menu_name: item.menu_name || item.name || "เมนูไม่ระบุชื่อ",
          
          // 👇 เพิ่มบรรทัดนี้ครับ! (ส่งราคาต่อจานไปด้วย)
          price: Number(item.price), 
          
          quantity: Number(item.quantity),
          total_price: Number(item.price) * Number(item.quantity),
          order_status: "Pending"
        };
        return orderService.create(payload);
      });
      // รอให้ส่งครบทุกรายการ
      await Promise.all(orderPromises);
      
      // 4. ถ้าผ่านหมด
      Swal.fire({
        icon: 'success',
        title: 'สั่งซื้อสำเร็จ! 🎉',
        text: 'อาหารกำลังเดินทางไปหาคุณ',
        timer: 2000,
        showConfirmButton: false
      });
      
      clearCart(); // ล้างตะกร้า
      navigate('/'); // กลับหน้าแรก

    } catch (error) {
      console.error("❌ Checkout Error:", error);
      
      // ดึงข้อความ Error จาก Backend มาแสดง
      const serverMessage = error.response?.data?.message || 
                            error.response?.data?.error || 
                            error.message;
                            
      Swal.fire({
        icon: 'error',
        title: 'สั่งซื้อไม่สำเร็จ',
        text: `Server แจ้งว่า: ${serverMessage}`,
      });
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <ShoppingBag size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">ตะกร้าของคุณว่างเปล่า</h2>
        <Link to="/" className="mt-4 bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition shadow-lg shadow-orange-200">
          กลับไปเลือกอาหาร
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Link to={`/shop/${currentShopId}`} className="inline-flex items-center text-gray-500 hover:text-orange-500 mb-6 transition">
          <ArrowLeft size={18} className="mr-1" /> เลือกเมนูเพิ่มเติม
        </Link>

        <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          ตะกร้าสินค้า <span className="text-orange-500 text-2xl">🛒</span>
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* รายการอาหาร */}
          <div className="flex-1 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
            {cartItems.map((item) => (
              <div key={item.menu_id} className="flex gap-4 p-4 border-b last:border-b-0 hover:bg-gray-50 transition">
                <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img 
                    src={`https://source.unsplash.com/200x200/?food,dish&sig=${item.menu_id}`} 
                    alt={item.menu_name} 
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.onerror=null; e.target.src = "https://placehold.co/200?text=No+Image"; }}
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{item.menu_name}</h3>
                    <p className="text-orange-500 font-bold">฿{Number(item.price).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1 shadow-inner">
                      <button 
                        onClick={() => decreaseQuantity ? decreaseQuantity(item.menu_id) : addToCart({...item, quantity: -1}, currentShopId)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:text-orange-500 transition"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="font-bold w-8 text-center text-gray-700">{item.quantity}</span>
                      <button 
                         onClick={() => addToCart(item, currentShopId)}
                         className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:text-orange-500 transition"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.menu_id)}
                      className="text-gray-400 hover:text-red-500 transition p-2 hover:bg-red-50 rounded-full"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* สรุปยอด (Summary) */}
          <div className="lg:w-80">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold text-gray-800 mb-4">สรุปคำสั่งซื้อ</h3>
              <div className="flex justify-between text-gray-600 mb-2">
                <span>ยอดรวม ({cartItems.reduce((a,b)=>a+b.quantity,0)} รายการ)</span>
                <span>฿{getTotalPrice().toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600 mb-4">
                <span>ค่าจัดส่ง</span>
                <span className="text-green-500 font-medium">ฟรี</span>
              </div>
              <div className="border-t pt-4 flex justify-between items-center mb-6">
                <span className="font-bold text-lg text-gray-800">ยอดสุทธิ</span>
                <span className="font-bold text-3xl text-orange-500">฿{getTotalPrice().toLocaleString()}</span>
              </div>
              <button 
                onClick={handleCheckout}
                className="w-full bg-orange-600 text-white py-3.5 rounded-xl font-bold hover:bg-orange-700 shadow-lg shadow-orange-200 active:scale-95 transition-all flex justify-center items-center gap-2"
              >
                ยืนยันการสั่งซื้อ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;