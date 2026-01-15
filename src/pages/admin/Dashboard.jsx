import { useEffect, useState, useRef } from 'react';
import { orderService } from '../../services/endpoints';
import Swal from 'sweetalert2';
import { ChefHat, Clock, CheckCircle, XCircle, MapPin, Phone, Search, Filter, Flame, Timer } from 'lucide-react';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentTime, setCurrentTime] = useState(new Date()); // ไว้สำหรับรันนาฬิกา
  
  const prevOrderCount = useRef(0);
  const notificationSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

  // 1. Fetch Orders & Auto Refresh
  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
        fetchOrders();
        setCurrentTime(new Date()); // อัปเดตเวลาทุกวินาทีเพื่อให้ Timer เดิน
    }, 2000); 
    return () => clearInterval(interval);
  }, []);

  // 2. Sound Alert
  useEffect(() => {
    if (orders.length > 0 && orders.length > prevOrderCount.current && prevOrderCount.current !== 0) {
        notificationSound.play().catch(e => {});
        const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, background: '#10b981', color: '#fff' });
        Toast.fire({ icon: 'success', title: '🚀 New Order Incoming!' });
    }
    prevOrderCount.current = orders.length;
  }, [orders]);

  const fetchOrders = async () => {
    try {
      const res = await orderService.getAll();
      const data = res.data.data || res.data || [];
      if (Array.isArray(data)) setOrders(data);
    } catch (error) { console.error("Error:", error); }
  };

// 🛠️ ฟังก์ชันเปลี่ยนสถานะแบบ "Mini Sci-Fi" (เล็ก กระชับ เท่)
  const handleChangeStatus = (order) => {
    Swal.fire({
      // ส่วนหัวข้อย่อขนาดลง
      title: `<div class="flex flex-col items-center gap-1">
                <span class="text-[10px] font-bold text-slate-500 tracking-widest uppercase">CONTROLS</span>
                <span class="text-xl font-black text-white">UPDATE STATUS</span>
                <span class="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono">#${order.order_id}</span>
              </div>`,
      background: '#0f172a',
      width: '380px', // 👈 กำหนดความกว้างให้เล็กลง (ไม่เต็มจอ)
      padding: '1.5rem',
      html: `
        <div class="grid grid-cols-2 gap-3 mt-4">
          <button id="btn-pending" class="group relative p-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500 transition-all duration-200 flex flex-col items-center gap-2 overflow-hidden">
            <div class="p-2 rounded-full bg-yellow-500/10 group-hover:bg-white/20 text-yellow-500 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <span class="text-yellow-500 group-hover:text-white font-bold tracking-wider uppercase text-[10px]">Pending</span>
          </button>

          <button id="btn-cooking" class="group relative p-3 rounded-xl border border-orange-500/20 bg-orange-500/5 hover:bg-orange-500 transition-all duration-200 flex flex-col items-center gap-2 overflow-hidden">
            <div class="p-2 rounded-full bg-orange-500/10 group-hover:bg-white/20 text-orange-500 group-hover:text-white transition-colors animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.1.2-2.2.6-3.3a1 1 0 0 1 .9 2.8z"/></svg>
            </div>
            <span class="text-orange-500 group-hover:text-white font-bold tracking-wider uppercase text-[10px]">Cooking</span>
          </button>

          <button id="btn-completed" class="group relative p-3 rounded-xl border border-green-500/20 bg-green-500/5 hover:bg-green-500 transition-all duration-200 flex flex-col items-center gap-2 overflow-hidden">
            <div class="p-2 rounded-full bg-green-500/10 group-hover:bg-white/20 text-green-500 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <span class="text-green-500 group-hover:text-white font-bold tracking-wider uppercase text-[10px]">Completed</span>
          </button>

          <button id="btn-cancelled" class="group relative p-3 rounded-xl border border-red-500/20 bg-red-500/5 hover:bg-red-500 transition-all duration-200 flex flex-col items-center gap-2 overflow-hidden">
            <div class="p-2 rounded-full bg-red-500/10 group-hover:bg-white/20 text-red-500 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            </div>
            <span class="text-red-500 group-hover:text-white font-bold tracking-wider uppercase text-[10px]">Cancel</span>
          </button>
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      closeButtonHtml: '<span class="text-slate-500 hover:text-white text-xl">&times;</span>',
      didOpen: () => {
        const handleUpdate = async (status) => {
           Swal.close();
           try {
             await orderService.updateStatus(order.order_id, status);
             setOrders(prev => prev.map(o => o.order_id === order.order_id ? { ...o, order_status: status } : o));
             const Toast = Swal.mixin({ toast: true, position: 'bottom-end', showConfirmButton: false, timer: 2000, background: '#1e293b', color: '#fff' });
             Toast.fire({ icon: 'success', title: `Updated to ${status}` });
           } catch (error) { Swal.fire('Error', 'Update failed', 'error'); }
        };

        document.getElementById('btn-pending').addEventListener('click', () => handleUpdate('Pending'));
        document.getElementById('btn-cooking').addEventListener('click', () => handleUpdate('Cooking'));
        document.getElementById('btn-completed').addEventListener('click', () => handleUpdate('Completed'));
        document.getElementById('btn-cancelled').addEventListener('click', () => handleUpdate('Cancelled'));
      }
    });
  };
git init
git add .
git commit -m "HAHAHA"
git branch -M main
git remote add origin <แปะลิงก์_Repo_ของคุณตรงนี้>
git push -u origin main
  const handleShowInfo = (order) => {
    Swal.fire({
      background: '#1e293b',
      color: '#fff',
      html: `
        <div class="text-left space-y-4">
           <h2 class="text-2xl font-bold text-orange-500 mb-4">Customer Details</h2>
           <div class="flex items-center gap-4 bg-slate-800 p-4 rounded-xl border border-slate-700">
              <div class="bg-orange-500/20 p-3 rounded-full text-orange-500"><span class="material-icons">person</span></div>
              <div>
                <p class="text-xs text-slate-400 uppercase">Customer Name</p>
                <p class="font-bold text-xl">${order.customer_name || 'Walk-in'}</p>
              </div>
           </div>
           <div class="flex items-center gap-4 bg-slate-800 p-4 rounded-xl border border-slate-700 cursor-pointer hover:bg-slate-700 transition" onclick="navigator.clipboard.writeText('${order.phone_number}')">
              <div class="bg-blue-500/20 p-3 rounded-full text-blue-400">📞</div>
              <div>
                <p class="text-xs text-slate-400 uppercase">Phone (Click to Copy)</p>
                <p class="font-bold text-xl font-mono text-blue-400">${order.phone_number || '-'}</p>
              </div>
           </div>
           <div class="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <p class="text-xs text-slate-400 uppercase mb-1">Address</p>
              <p class="text-gray-300">${order.address || 'Pick-up at store'}</p>
           </div>
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true
    });
  };

  // 🔥 ฟังก์ชันคำนวณเวลาที่ผ่านไป (Time Elapsed)
  const getTimeElapsed = (dateString) => {
    const start = new Date(dateString);
    const diff = Math.floor((currentTime - start) / 1000); // วินาที
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    
    // ถ้าเกิน 15 นาทีให้เป็นสีแดง
    const color = minutes >= 15 ? 'text-red-500 animate-pulse' : 'text-gray-400';
    return <span className={`font-mono font-bold ${color}`}>{minutes}m {seconds}s</span>;
  };

  const filteredOrders = orders.filter(o => {
    const matchSearch = (o.customer_name+o.menu_name+o.order_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || o.order_status === statusFilter;
    return matchSearch && matchStatus;
  });

  // สีขอบการ์ดตามสถานะ
  const getBorderColor = (status) => {
    switch (status) {
      case 'Pending': return 'border-l-4 border-l-yellow-500';
      case 'Cooking': return 'border-l-4 border-l-orange-600 ring-2 ring-orange-500/20';
      case 'Completed': return 'border-l-4 border-l-green-500 opacity-70';
      case 'Cancelled': return 'border-l-4 border-l-red-500 opacity-50 grayscale';
      default: return 'border-l-4 border-l-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white pb-10 font-sans">
      
      {/* 🚀 Top Bar: Dashboard Header */}
      <div className="bg-[#1e293b] p-4 shadow-2xl border-b border-slate-700 sticky top-0 z-20 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
            <div className="bg-orange-600 p-2.5 rounded-xl shadow-lg shadow-orange-600/20">
                <ChefHat size={28} className="text-white"/>
            </div>
            <div>
                <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                    KDS <span className="text-orange-500">PRO</span>
                </h1>
                <p className="text-slate-400 text-xs font-medium flex items-center gap-1.5">
                   <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></span> 
                   SYSTEM ONLINE • {currentTime.toLocaleTimeString('th-TH')}
                </p>
            </div>
        </div>

        {/* Status Pills */}
        <div className="flex gap-3">
            <div className="flex flex-col items-center bg-[#0f172a] px-5 py-1.5 rounded-lg border border-slate-700/50">
                <span className="text-[10px] text-slate-400 font-bold tracking-wider">PENDING</span>
                <span className="text-2xl font-bold text-yellow-400 leading-none">{orders.filter(o=>o.order_status==='Pending').length}</span>
            </div>
            <div className="flex flex-col items-center bg-[#0f172a] px-5 py-1.5 rounded-lg border border-slate-700/50">
                <span className="text-[10px] text-slate-400 font-bold tracking-wider">COOKING</span>
                <span className="text-2xl font-bold text-orange-500 leading-none">{orders.filter(o=>o.order_status==='Cooking').length}</span>
            </div>
            <div className="flex flex-col items-center bg-[#0f172a] px-5 py-1.5 rounded-lg border border-slate-700/50">
                <span className="text-[10px] text-slate-400 font-bold tracking-wider">DONE</span>
                <span className="text-2xl font-bold text-green-500 leading-none">{orders.filter(o=>o.order_status==='Completed').length}</span>
            </div>
        </div>
      </div>

      {/* 🛠️ Toolbar */}
      <div className="p-6 flex flex-col md:flex-row gap-4 items-center">
         <div className="flex bg-[#1e293b] p-1.5 rounded-xl border border-slate-700 shadow-sm overflow-x-auto w-full md:w-auto">
            {['All', 'Pending', 'Cooking', 'Completed'].map(status => (
                <button key={status} onClick={() => setStatusFilter(status)}
                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 flex items-center gap-2 whitespace-nowrap
                        ${statusFilter===status 
                            ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30' 
                            : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}>
                    {status === 'Cooking' && <Flame size={14} className={statusFilter===status ? 'animate-bounce' : ''}/>}
                    {status}
                </button>
            ))}
         </div>
         
         <div className="flex-1 relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20}/>
            <input type="text" placeholder="Search Order ID, Menu, or Customer..." 
                   className="w-full pl-12 pr-4 py-3.5 bg-[#1e293b] rounded-xl border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500 transition shadow-sm"
                   value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)}/>
         </div>
      </div>

      {/* 🃏 Cards Grid Layout (The Modern Look) */}
      <div className="px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredOrders.map(order => (
            <div key={order.order_id} 
                 className={`bg-[#1e293b] rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 group flex flex-col ${getBorderColor(order.order_status)}`}>
                
                {/* Card Header */}
                <div className="p-4 flex justify-between items-start border-b border-slate-700/50 bg-[#253045]">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order</span>
                            <span className="bg-slate-700 text-white px-2 py-0.5 rounded text-xs font-mono font-bold">#{order.order_id}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <Timer size={12}/> {getTimeElapsed(order.order_date)} ago
                        </div>
                    </div>
                    
                    {/* Status Badge */}
                    <div onClick={() => handleChangeStatus(order)} className="cursor-pointer">
                        {order.order_status === 'Pending' && <span className="bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/30 flex items-center gap-1"><Clock size={12}/> PENDING</span>}
                        {order.order_status === 'Cooking' && <span className="bg-orange-500/20 text-orange-500 px-3 py-1 rounded-full text-xs font-bold border border-orange-500/30 flex items-center gap-1 animate-pulse"><Flame size={12}/> COOKING</span>}
                        {order.order_status === 'Completed' && <span className="bg-green-500/20 text-green-500 px-3 py-1 rounded-full text-xs font-bold border border-green-500/30 flex items-center gap-1"><CheckCircle size={12}/> DONE</span>}
                        {order.order_status === 'Cancelled' && <span className="bg-red-500/20 text-red-500 px-3 py-1 rounded-full text-xs font-bold border border-red-500/30 flex items-center gap-1"><XCircle size={12}/> CANCEL</span>}
                    </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex gap-4 items-center flex-1">
                     <div className="w-16 h-16 rounded-xl overflow-hidden shadow-md flex-shrink-0 relative">
                        <img src={order.image_url || 'https://placehold.co/150'} className="w-full h-full object-cover group-hover:scale-110 transition duration-500"/>
                        {order.order_status === 'Cooking' && <div className="absolute inset-0 bg-orange-500/20 animate-pulse"></div>}
                     </div>
                     <div>
                        <h3 className="font-bold text-lg text-gray-100 leading-tight">{order.menu_name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-slate-400 text-sm">Qty:</span>
                            <span className="text-xl font-bold text-white bg-slate-700 px-2 rounded">x{order.quantity}</span>
                        </div>
                     </div>
                </div>

                {/* Card Footer */}
                <div className="bg-[#0f172a]/50 p-4 border-t border-slate-700/50 flex flex-col gap-3">
                    <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2 text-slate-300">
                             <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs">👤</div>
                             <span className="font-medium truncate max-w-[100px]">{order.customer_name}</span>
                        </div>
                        <span className="font-mono font-bold text-orange-400">฿{Number(order.total_price).toLocaleString()}</span>
                    </div>

                    <div className="flex gap-2 mt-1">
                        <button onClick={() => handleChangeStatus(order)} 
                            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg text-xs font-bold transition border border-slate-600">
                            UPDATE
                        </button>
                        <button onClick={() => handleShowInfo(order)} 
                            className="w-10 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white py-2 rounded-lg transition flex items-center justify-center border border-blue-600/30">
                            <MapPin size={16}/>
                        </button>
                    </div>
                </div>
            </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="flex flex-col items-center justify-center h-96 text-slate-600">
            <Filter size={64} className="mb-4 opacity-50"/>
            <p className="text-xl font-bold">No Active Orders</p>
            <p className="text-sm">Kitchen is clear, Chef!</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;