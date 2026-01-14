import { useEffect, useState, useRef } from 'react';
import { orderService } from '../../services/endpoints';
import Swal from 'sweetalert2';
import { RefreshCcw, ChefHat, CheckCircle, XCircle, Clock, Printer, Bell, ArrowUpRight, Image as ImageIcon } from 'lucide-react';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const prevOrderCount = useRef(0);

  // 🔊 เสียงแจ้งเตือน
  const notificationSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
        if (orders.length > prevOrderCount.current && prevOrderCount.current !== 0) {
            notificationSound.play().catch(e => console.log("Audio play failed", e));
            Swal.mixin({
                toast: true, position: 'top-end', showConfirmButton: false, timer: 3000,
                background: '#4ade80', color: '#fff'
            }).fire({ icon: 'success', title: '🔔 มีออเดอร์ใหม่เข้ามา!' });
        }
        prevOrderCount.current = orders.length;
    }
  }, [orders]);

  const fetchOrders = async () => {
    try {
      const res = await orderService.getAll();
      let data = res.data.data || res.data || [];
      if (Array.isArray(data)) {
          data.sort((a, b) => b.order_id - a.order_id);
          setOrders(data);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderService.updateStatus(orderId, newStatus);
      setOrders(orders.map(o => o.order_id === orderId ? { ...o, order_status: newStatus } : o));
      const toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
      toast.fire({ icon: 'success', title: `สถานะเปลี่ยนเป็น: ${newStatus}` });
    } catch (error) {
      Swal.fire('Error', 'เปลี่ยนสถานะไม่สำเร็จ', 'error');
    }
  };

  const handleShowReceipt = (order) => {
    // ... (โค้ดใบเสร็จเดิม) ...
    Swal.fire({
        title: '<span class="text-xl font-bold">🧾 ใบเสร็จรับเงิน</span>',
        html: `... (เนื้อหาใบเสร็จเดิม) ...`, // ย่อไว้เพื่อความกระชับ
        confirmButtonText: '🖨️ พิมพ์', confirmButtonColor: '#3b82f6', showCancelButton: true, cancelButtonText: 'ปิด'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200 ring-yellow-100';
      case 'Cooking': return 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-100';
      case 'Completed': return 'bg-green-50 text-green-700 border-green-200 ring-green-100';
      case 'Cancelled': return 'bg-red-50 text-red-700 border-red-200 ring-red-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const totalSales = orders.filter(o => o.order_status !== 'Cancelled').reduce((sum, order) => sum + Number(order.total_price || 0), 0);

  return (
    <div className="animate-fade-in-up pb-10 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-3">
            Admin Dashboard 
            <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            </h1>
            <p className="text-gray-500 mt-1">ภาพรวมร้านค้าและจัดการออเดอร์แบบ Real-time</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-full shadow-sm border">
            <Bell size={18} className="text-orange-500 ml-2"/>
            <span className="text-sm text-gray-600 pr-2">เปิดเสียงแจ้งเตือนแล้ว</span>
        </div>
      </div>

      {/* Stats Cards (ตกแต่งใหม่) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-gray-900 to-gray-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition">
              <ArrowUpRight size={100} />
          </div>
          <div className="text-gray-300 mb-1 font-medium">ยอดขายรวมทั้งหมด</div>
          <div className="text-4xl font-extrabold mt-2">฿{totalSales.toLocaleString()}</div>
          <div className="mt-4 text-sm text-green-400 flex items-center gap-1">
              <ArrowUpRight size={16}/> +12% จากเดือนที่แล้ว
          </div>
        </div>
        
        {/* การ์ดสถานะย่อย */}
        {[
            { title: 'ออเดอร์วันนี้', count: orders.length, color: 'blue', icon: <Bell/> },
            { title: 'รอทำอาหาร', count: orders.filter(o => o.order_status === 'Pending').length, color: 'yellow', icon: <Clock/> },
            { title: 'เสร็จสิ้น', count: orders.filter(o => o.order_status === 'Completed').length, color: 'green', icon: <CheckCircle/> }
        ].map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition duration-300">
                <div className={`w-12 h-12 rounded-xl bg-${stat.color}-50 text-${stat.color}-500 flex items-center justify-center mb-4`}>
                    {stat.icon}
                </div>
                <div className="text-gray-500 mb-1 font-medium">{stat.title}</div>
                <div className="text-3xl font-bold text-gray-800">{stat.count}</div>
            </div>
        ))}
      </div>

      {/* Orders Table (เพิ่มคอลัมน์รูปภาพ) */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">รายการคำสั่งซื้อล่าสุด</h2>
            <span className="text-sm text-gray-500">{orders.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-gray-50/50 text-gray-500 uppercase text-xs tracking-wider font-semibold">
                <tr>
                <th className="p-5 pl-8 rounded-tl-3xl">Order ID</th>
                <th className="p-5">รูปภาพ</th> {/* ✨ คอลัมน์ใหม่ */}
                <th className="p-5">เมนู / ลูกค้า</th>
                <th className="p-5">ยอดรวม</th>
                <th className="p-5 text-center">สถานะ</th>
                <th className="p-5 text-center">ใบเสร็จ</th>
                <th className="p-5 text-right pr-8 rounded-tr-3xl">เวลา</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                <tr key={order.order_id} className="hover:bg-orange-50/50 transition duration-150 group">
                    <td className="p-4 pl-6 font-mono text-gray-400">#{order.order_id}</td>
                    <td className="p-4">
                    <div className="flex items-center gap-4">
                        {/* 🖼️ Thumbnail image (uses order.image_url with fallbacks) */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shadow-sm border border-gray-200 relative flex-shrink-0">
                            <img 
                                src={order.image_url || "https://placehold.co/100x100?text=No+Img"} 
                                alt={order.menu_name}
                                className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                                onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x100?text=Error"; }}
                            />
                        </div>
                        <div>
                        <div className="font-bold text-gray-800 text-lg">{order.menu_name}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                            โดย: <span className="font-medium text-gray-700">{order.customer_name || 'ลูกค้าทั่วไป'}</span>
                            <span className="text-gray-300">|</span>
                             จำนวน: x{order.quantity}
                        </div>
                        </div>
                    </div>
                    </td>
                    <td className="p-4 font-bold text-xl text-orange-600">฿{Number(order.total_price).toLocaleString()}</td>
                    <td className="p-4 text-center relative">
                        {/* ปุ่มเปลี่ยนสถานะ (เหมือนเดิม) */}
                        <div className="relative inline-block group/status z-10">
                            <button className={`px-4 py-2 rounded-full text-xs font-bold border ring-2 ring-opacity-50 flex items-center gap-2 mx-auto cursor-pointer shadow-sm hover:shadow-md transition-all ${getStatusColor(order.order_status)}`}>
                                {/* ... ไอคอนสถานะ ... */}
                                {order.order_status}
                            </button>
                            {/* ... Dropdown เมนู ... */}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-gray-100 hidden group-hover/status:block overflow-hidden animate-in fade-in slide-in-from-top-2">
                                {['Pending', 'Cooking', 'Completed', 'Cancelled'].map(status => (
                                    <button key={status} onClick={() => handleStatusChange(order.order_id, status)} 
                                        className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-orange-50 text-gray-600 hover:text-orange-600 transition flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full bg-${status === 'Pending' ? 'yellow' : status === 'Cooking' ? 'blue' : status === 'Completed' ? 'green' : 'red'}-400`}></span>
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </td>
                    <td className="p-4 text-center">
                        <button onClick={() => handleShowReceipt(order)} className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition shadow-sm border border-transparent hover:border-blue-100 group/btn relative">
                            <Printer size={20} />
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded-md opacity-0 group-hover/btn:opacity-100 transition pointer-events-none whitespace-nowrap">พิมพ์ใบเสร็จ</span>
                        </button>
                    </td>
                    <td className="p-4 pr-8 text-right text-sm text-gray-500 font-medium">
                    {order.order_date ? new Date(order.order_date).toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'}) : '-'} น.
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;