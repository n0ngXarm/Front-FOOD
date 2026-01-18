import { useEffect, useState, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { orderService } from '../../services/endpoints';
import Swal from 'sweetalert2';
import { ClipboardList, Printer, Search, AlertCircle, Edit, MoreHorizontal, Clock, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const { darkMode } = useOutletContext();
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const prevOrderCount = useRef(0);
  const notificationSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

  // 1. Fetch Orders & Timer
  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
        fetchOrders();
        setCurrentTime(new Date());
    }, 3000); 
    return () => clearInterval(interval);
  }, []);

  // 2. Alert Sound
  useEffect(() => {
    if (orders.length > 0 && orders.length > prevOrderCount.current && prevOrderCount.current !== 0) {
        notificationSound.play().catch(e => {});
        const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, background: '#22c55e', color: '#fff' });
        Toast.fire({ icon: 'success', title: 'ได้รับคำสั่งซื้อใหม่' });
    }
    prevOrderCount.current = orders.length;
  }, [orders]);

  const fetchOrders = async () => {
    try {
      const res = await orderService.getAll();
      const data = res.data.data || res.data || [];
      if (Array.isArray(data)) {
          data.sort((a, b) => b.order_id - a.order_id);
          setOrders(data);
      }
    } catch (error) { console.error("Error:", error); }
  };

  // 🖨️ ฟังก์ชัน Print (แยกออกมาเรียกใช้ได้)
  const handlePrint = (e, order) => {
    e.stopPropagation(); // กันไม่ให้เด้ง Popup ซ้อน
    const printWindow = window.open('', '', 'height=600,width=400');
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt #${order.order_id}</title>
          <style>
            @page { size: 80mm auto; margin: 0; }
            body { font-family: Tahoma, sans-serif; padding: 10px; text-align: center; color: #000; font-size: 10px; width: 100%; max-width: 80mm; margin: 0 auto; }
            .header { margin-bottom: 10px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
            .title { font-size: 14px; font-weight: bold; margin-bottom: 5px; }
            .customer-section { text-align: left; margin: 10px 0; border-bottom: 1px dashed #000; padding-bottom: 10px; }
            .label { font-weight: bold; }
            .items { width: 100%; text-align: left; margin-top: 10px; border-collapse: collapse; }
            .items th { border-bottom: 1px solid #000; padding: 2px 0; font-size: 9px; }
            .total-section { margin-top: 15px; border-top: 2px solid #000; border-bottom: 2px solid #000; padding: 10px 0; font-size: 12px; font-weight: bold; display: flex; justify-content: space-between; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">ใบเสร็จรับเงิน (RECEIPT)</div>
            <div>วันที่: ${new Date().toLocaleString('th-TH')}</div>
          </div>
          <div class="customer-section">
            <div><span class="label">เลขที่:</span> #${order.order_id}</div>
            <div><span class="label">ลูกค้า:</span> ${order.customer_name || 'ลูกค้าทั่วไป'}</div>
            <div><span class="label">โทร:</span> ${order.phone_number || '-'}</div>
            <div><span class="label">ที่อยู่:</span> ${order.address || 'รับที่ร้าน'}</div>
          </div>
          <table class="items">
            <thead><tr><th align="left">รายการ</th><th align="center">จำนวน</th><th align="right">ราคา</th></tr></thead>
            <tbody>
              <tr><td>${order.menu_name}</td><td align="center">x${order.quantity}</td><td align="right">${Number(order.total_price).toLocaleString()}</td></tr>
            </tbody>
          </table>
          <div class="total-section"><span>ยอดสุทธิ</span><span>฿${Number(order.total_price).toLocaleString()}</span></div>
          <div style="margin-top:20px;">ขอบคุณที่ใช้บริการ</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
  };

  // 🛠️ Popup จัดการออเดอร์ (แก้ไขให้ปุ่มกดติดแน่นอน)
  const openOrderAction = (order) => {
    Swal.fire({
      title: `<span style="font-size: 18px">จัดการคำสั่งซื้อ #${order.order_id}</span>`,
      background: darkMode ? '#1e293b' : '#fff',
      color: darkMode ? '#fff' : '#000',
      width: '450px',
      showConfirmButton: false, showCloseButton: true,
      html: `
        <div class="text-left bg-opacity-50 p-4 rounded-lg border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'} mb-4">
            <div class="flex justify-between border-b ${darkMode ? 'border-slate-600' : 'border-gray-300'} pb-2 mb-2">
                <span class="font-bold text-lg">${order.customer_name || 'ไม่ระบุชื่อ'}</span>
                <span class="font-bold text-orange-500 text-xl">฿${Number(order.total_price).toLocaleString()}</span>
            </div>
            <div class="text-sm mb-1">📞 <b>${order.phone_number || '-'}</b></div>
            <div class="text-sm mb-2 opacity-70">📍 ${order.address || 'รับสินค้าหน้าร้าน'}</div>
            <div class="flex gap-3 items-center mt-3 pt-3 border-t ${darkMode ? 'border-slate-600' : 'border-gray-300'}">
                <div class="flex-1">
                    <div class="font-bold text-base">${order.menu_name}</div>
                    <div class="text-sm opacity-70">จำนวน: <b class="text-lg">x${order.quantity}</b></div>
                </div>
            </div>
        </div>

        <button id="btn-print-popup" class="w-full py-2.5 mb-4 rounded-lg bg-blue-600 text-white font-bold flex justify-center gap-2 hover:bg-blue-700 transition text-sm shadow-md">
            <Printer size={18}/> พิมพ์ใบเสร็จ (Print)
        </button>

        <div class="grid grid-cols-2 gap-3">
           <button id="btn-cancelled" class="p-3 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition font-bold flex items-center justify-center gap-2">
                ยกเลิก (Cancel)
           </button>
           <button id="btn-completed" class="p-3 rounded-lg bg-green-600 text-white hover:bg-green-700 shadow-lg transition font-bold flex items-center justify-center gap-2">
                เสร็จสิ้น (Done)
           </button>
        </div>
      `,
      didOpen: () => {
        // ใช้ setTimeout เพื่อรอให้ DOM สร้างเสร็จก่อนผูก Event
        setTimeout(() => {
            document.getElementById('btn-print-popup')?.addEventListener('click', () => handlePrint({stopPropagation:()=>{}}, order));
            
            const updateStatus = (status) => {
                Swal.close();
                orderService.updateStatus(order.order_id, status).then(() => {
                    setOrders(prev => prev.map(o => o.order_id === order.order_id ? { ...o, order_status: status } : o));
                    Swal.fire({ icon: 'success', title: 'บันทึกสถานะเรียบร้อย', timer: 1500, showConfirmButton: false, background: darkMode ? '#1e293b' : '#fff', color: darkMode ? '#fff' : '#000' });
                });
            };

            document.getElementById('btn-completed')?.addEventListener('click', () => updateStatus('Completed'));
            document.getElementById('btn-cancelled')?.addEventListener('click', () => updateStatus('Cancelled'));
        }, 100);
      }
    });
  };

  const getTimeElapsed = (dateString) => {
    const start = new Date(dateString);
    const diff = Math.floor((currentTime - start) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    const color = minutes >= 15 ? 'text-red-500 font-bold animate-pulse' : 'opacity-60';
    return <span className={`font-mono ${color}`}>{minutes}น. {seconds}วิ.</span>;
  };

  const filteredOrders = orders.filter(o => {
    const matchSearch = (o.customer_name+o.menu_name+o.order_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || o.order_status === statusFilter;
    return matchSearch && matchStatus;
  });

  const theme = {
      textHead: darkMode ? 'text-white' : 'text-slate-800',
      textSub: darkMode ? 'text-slate-400' : 'text-slate-500',
      cardBg: darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-gray-200 shadow-sm',
      tableHead: darkMode ? 'bg-slate-900/50 text-slate-300' : 'bg-gray-50 text-gray-600',
      tableRow: darkMode ? 'hover:bg-slate-700/40 border-slate-700' : 'hover:bg-blue-50/50 border-gray-100',
      input: darkMode ? 'bg-slate-900 border-slate-600 text-white placeholder-slate-500' : 'bg-white border-gray-200 text-slate-800 placeholder-gray-400',
      tabActive: darkMode ? 'bg-blue-600 text-white' : 'bg-slate-800 text-white',
      tabInactive: darkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-gray-100'
  };

  const getStatusBadge = (status) => {
    const map = {
        'Pending': { label: 'รอดำเนินการ', class: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
        'Completed': { label: 'เสร็จสิ้น', class: 'bg-green-100 text-green-800 border-green-200' },
        'Cancelled': { label: 'ยกเลิก', class: 'bg-red-100 text-red-800 border-red-200' }
    };
    const s = map[status] || { label: status, class: 'bg-gray-100' };
    return <span className={`px-2 py-1 rounded text-xs font-bold border ${s.class}`}>{s.label}</span>;
  };

  return (
    <div className="animate-fade-in-up pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
        <div>
            <h1 className={`text-2xl font-bold flex items-center gap-2 ${theme.textHead}`}>
                <ClipboardList className="text-blue-500"/> รายการคำสั่งซื้อ (Orders)
            </h1>
            <p className={theme.textSub}>ตรวจสอบและจัดการสถานะออเดอร์ล่าสุด</p>
        </div>
        <div className="flex gap-3">
             <div className={`px-5 py-3 rounded-xl border flex flex-col items-center justify-center min-w-[140px] ${theme.cardBg}`}>
                <div className="text-[10px] font-bold opacity-60 uppercase tracking-wider">ยอดขายวันนี้</div>
                <div className="text-2xl font-bold text-green-500">฿{orders.filter(o=>o.order_status!=='Cancelled').reduce((sum,o)=>sum+Number(o.total_price),0).toLocaleString()}</div>
             </div>
             <div className={`px-5 py-3 rounded-xl border flex flex-col items-center justify-center min-w-[140px] ${theme.cardBg}`}>
                <div className="text-[10px] font-bold opacity-60 uppercase tracking-wider">รอดำเนินการ</div>
                <div className="text-2xl font-bold text-yellow-500 flex items-center gap-2">
                    {orders.filter(o=>o.order_status==='Pending').length} <span className="flex h-3 w-3 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span></span>
                </div>
             </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
         <div className={`flex p-1 rounded-lg border ${theme.cardBg}`}>
            {['All', 'Pending', 'Completed', 'Cancelled'].map(status => (
                <button key={status} onClick={() => setStatusFilter(status)}
                    className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${statusFilter===status ? theme.tabActive : theme.tabInactive}`}>
                    {status === 'All' ? 'ทั้งหมด' : (status==='Pending'?'รอดำเนินการ':(status==='Completed'?'เสร็จสิ้น':'ยกเลิก'))}
                </button>
            ))}
         </div>
         <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={18}/>
            <input 
                type="text" placeholder="ค้นหาชื่อลูกค้า, เมนู..." 
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${theme.input}`}
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
      </div>

      {/* Table */}
      <div className={`rounded-xl overflow-hidden border shadow-sm ${theme.cardBg}`}>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className={`text-xs uppercase font-bold tracking-wider ${theme.tableHead}`}>
                    <tr>
                        <th className="p-4 w-20">#ID</th>
                        <th className="p-4">รายการอาหาร</th>
                        <th className="p-4 w-40">ข้อมูลลูกค้า</th>
                        <th className="p-4 w-32 text-center">สถานะ</th>
                        <th className="p-4 w-28 text-right">ยอดรวม</th>
                        <th className="p-4 w-32 text-right">เวลา</th>
                        <th className="p-4 w-24 text-center">จัดการ</th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {filteredOrders.map(order => (
                        <tr key={order.order_id} 
                            // ✅ ทำให้ทั้งแถวกดได้ (เปิด Popup)
                            onClick={() => openOrderAction(order)}
                            className={`cursor-pointer transition border-b last:border-0 ${theme.tableRow} ${order.order_status === 'Pending' ? (darkMode?'bg-yellow-500/5':'bg-yellow-50') : ''}`}>
                            
                            <td className={`p-4 font-mono font-medium ${theme.textSub}`}>#{order.order_id}</td>
                            
                            <td className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded bg-gray-200 overflow-hidden flex-shrink-0 border border-gray-300">
                                        <img src={order.image_url} className="w-full h-full object-cover" onError={(e)=>{e.target.src='https://placehold.co/100'}}/>
                                    </div>
                                    <div>
                                        <div className={`font-bold ${theme.textHead}`}>{order.menu_name}</div>
                                        <div className="text-xs opacity-60">จำนวน: x{order.quantity}</div>
                                    </div>
                                </div>
                            </td>
                            
                            <td className="p-4">
                                <div className={`font-medium ${theme.textHead}`}>{order.customer_name || 'ไม่ระบุชื่อ'}</div>
                                <div className="text-xs opacity-60 font-mono">{order.phone_number || '-'}</div>
                            </td>
                            
                            <td className="p-4 text-center">
                                {/* ✅ คลิกที่สถานะก็ได้ */}
                                <div onClick={(e) => { e.stopPropagation(); openOrderAction(order); }}>
                                    {getStatusBadge(order.order_status)}
                                </div>
                            </td>

                            <td className={`p-4 text-right font-bold ${theme.textHead}`}>฿{Number(order.total_price).toLocaleString()}</td>
                            
                            <td className="p-4 text-right text-xs">
                                {order.order_status === 'Pending' ? (
                                    <div className="flex items-center justify-end gap-1"><Clock size={12}/> {getTimeElapsed(order.order_date)}</div>
                                ) : <span className="opacity-40">-</span>}
                            </td>

                            <td className="p-4 text-center">
                                <div className="flex justify-center gap-2">
                                    {/* ✅ ปุ่มปริ้น (สีฟ้า) */}
                                    <button onClick={(e) => handlePrint(e, order)} className={`p-2 rounded-lg transition hover:bg-blue-600 hover:text-white border ${darkMode ? 'border-slate-700 text-slate-400 hover:border-blue-600' : 'border-gray-200 text-slate-500 hover:bg-blue-500'}`} title="พิมพ์ใบเสร็จ">
                                        <Printer size={16}/>
                                    </button>
                                    {/* ✅ ปุ่มจัดการ (สีส้ม) */}
                                    <button onClick={(e) => { e.stopPropagation(); openOrderAction(order); }} className={`p-2 rounded-lg transition hover:bg-orange-500 hover:text-white border ${darkMode ? 'border-slate-700 text-slate-400 hover:border-orange-500' : 'border-gray-200 text-slate-500 hover:bg-orange-500'}`} title="จัดการออเดอร์">
                                        <Edit size={16}/>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            {filteredOrders.length === 0 && (
                <div className="py-20 text-center opacity-50 flex flex-col items-center">
                    <AlertCircle size={40} className="mb-2 text-slate-400"/>
                    <p>ไม่พบรายการคำสั่งซื้อในสถานะนี้</p>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default Dashboard;