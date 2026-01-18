import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom'; // 👈 Import นี้สำคัญ
import { menuService } from '../../services/endpoints';
import Swal from 'sweetalert2';
import { Plus, Edit3, Trash2, Search } from 'lucide-react';

const ManageMenu = () => {
  const { darkMode } = useOutletContext(); // รับค่า Theme
  const [menus, setMenus] = useState([]);
  const [searchTerm, setSearchTerm] = useState(''); // เพิ่มค้นหาแบบง่ายๆ

  useEffect(() => { fetchMenus(); }, []);

  const fetchMenus = async () => { /* ... Logic เดิม ... */ 
      try {
        const res = await menuService.getAll();
        setMenus(res.data.data || res.data || []);
      } catch (e) {}
  };
  
  const openMenuModal = (menu = null) => { /* ... Logic Popup เดิม ... */ Swal.fire('Info', 'ใช้ Popup เดิมครับ'); };
  const handleDelete = (id) => { /* ... Logic Delete เดิม ... */ };

  // กรองเมนู
  const filteredMenus = menus.filter(m => m.menu_name.toLowerCase().includes(searchTerm.toLowerCase()));

  // 🎨 Style Config
  const style = {
      card: darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100 shadow-sm',
      textHead: darkMode ? 'text-white' : 'text-slate-800',
      textBody: darkMode ? 'text-slate-300' : 'text-slate-600',
      priceTag: darkMode ? 'bg-slate-900 text-orange-400 border-slate-700' : 'bg-orange-50 text-orange-600 border-orange-100',
      searchBox: darkMode ? 'bg-slate-800 border-slate-600 text-white placeholder-slate-500' : 'bg-white border-gray-200 text-slate-800 placeholder-gray-400'
  };

  return (
    <div className="animate-fade-in-up pb-20">
      
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
            <h1 className={`text-3xl font-bold ${style.textHead}`}>เมนูอาหาร 🥗</h1>
            <p className={`text-sm ${style.textBody}`}>รายการอาหารทั้งหมดในร้าน</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input 
                    type="text" 
                    placeholder="ค้นหาเมนู..." 
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-orange-500 ${style.searchBox}`}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>
            <button onClick={() => openMenuModal()} className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-3 rounded-xl font-bold shadow-lg hover:shadow-orange-500/30 transition flex items-center gap-2">
                <Plus size={20}/> <span className="hidden md:inline">เพิ่มเมนู</span>
            </button>
        </div>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredMenus.map((menu) => (
          <div key={menu.menu_id} className={`group rounded-2xl p-3 border transition-all hover:-translate-y-1 ${style.card}`}>
            
            {/* Image Area */}
            <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-gray-100 mb-3">
                <img src={menu.image_url || 'https://placehold.co/400'} className="w-full h-full object-cover group-hover:scale-110 transition duration-500"/>
                <div className={`absolute top-2 right-2 px-2 py-1 rounded-lg text-xs font-bold border shadow-sm ${style.priceTag}`}>
                    ฿{menu.price}
                </div>
            </div>

            {/* Content */}
            <div className="px-1">
                <h3 className={`font-bold text-lg truncate ${style.textHead}`}>{menu.menu_name}</h3>
                <p className={`text-xs line-clamp-2 mt-1 h-8 ${style.textBody}`}>{menu.description || '-'}</p>
                
                <div className="flex gap-2 mt-4">
                    <button onClick={() => openMenuModal(menu)} className="flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 py-2 rounded-lg text-xs font-bold transition">แก้ไข</button>
                    <button onClick={() => handleDelete(menu.menu_id)} className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 py-2 rounded-lg text-xs font-bold transition">ลบ</button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageMenu;