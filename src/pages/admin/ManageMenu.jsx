import { useEffect, useState } from 'react';
import { menuService } from '../../services/endpoints';
import Swal from 'sweetalert2';
import { Plus, Edit, Trash2, DollarSign, FileText } from 'lucide-react';

const ManageMenu = () => {
  const [menus, setMenus] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchMenus(); }, []);

  const fetchMenus = async () => {
    setIsLoading(true);
    try {
      const res = await menuService.getAll();
      setMenus(res.data.data || res.data || []);
    } catch (error) { console.error(error); }
    setIsLoading(false);
  };

  // 🔥 Popup แบบใหม่: อัปโหลดรูปเมนูจากเครื่อง + กรอกง่าย
  const openMenuModal = (menu = null) => {
    Swal.fire({
      title: `<span class="text-2xl font-bold text-gray-800">${menu ? '✏️ แก้ไขเมนู' : '🍲 เพิ่มเมนูใหม่'}</span>`,
      html: `
        <div class="flex flex-col gap-4 text-left">
            
            <div class="relative w-full h-56 bg-gray-100 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 group cursor-pointer shadow-inner" 
                 onclick="document.getElementById('swal-file').click()">
                <img id="preview-img" src="${menu?.image_url || 'https://placehold.co/600x400?text=Upload+Food+Photo'}" 
                     class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                     onerror="this.src='https://placehold.co/600x400?text=No+Image'">
                
                <div class="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                    <span class="text-white text-3xl mb-2">📷</span>
                    <span class="text-white font-bold bg-black/50 px-3 py-1 rounded-full text-sm">คลิกเพื่ออัปโหลดรูป</span>
                </div>
            </div>
            <input type="file" id="swal-file" class="hidden" accept="image/*">

            <div>
                <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">ชื่อเมนูอาหาร</label>
                <input id="swal-name" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition font-bold text-gray-800 text-lg" 
                       placeholder="เช่น ข้าวกะเพราหมูสับ" value="${menu?.menu_name || ''}">
            </div>

            <div class="grid grid-cols-1">
                 <div>
                    <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">ราคา (บาท)</label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span class="text-orange-500 font-bold">฿</span>
                        </div>
                        <input id="swal-price" type="number" class="w-full p-3 pl-8 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition font-bold text-orange-600 text-xl" 
                               placeholder="0.00" value="${menu?.price || ''}">
                    </div>
                 </div>
            </div>

            <div>
                <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">รายละเอียด / ส่วนประกอบ</label>
                <textarea id="swal-desc" rows="3" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition resize-none" 
                          placeholder="ใส่รายละเอียดเมนูให้น่ากิน...">${menu?.description || ''}</textarea>
            </div>
        </div>
      `,
      width: '500px',
      showCancelButton: true,
      confirmButtonText: 'บันทึกเมนู',
      confirmButtonColor: '#f97316',
      cancelButtonText: 'ยกเลิก',
      cancelButtonColor: '#94a3b8',
      focusConfirm: false,
      didOpen: () => {
          // 🛠️ Script จัดการการเลือกไฟล์รูป
          const fileInput = document.getElementById('swal-file');
          const preview = document.getElementById('preview-img');
          
          fileInput.addEventListener('change', () => {
              const file = fileInput.files[0];
              if (file) {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                      preview.src = e.target.result; // เปลี่ยนรูป Preview ทันที
                  };
                  reader.readAsDataURL(file);
              }
          });
      },
      preConfirm: () => {
        const name = document.getElementById('swal-name').value;
        const price = document.getElementById('swal-price').value;
        const imageSrc = document.getElementById('preview-img').src;

        if (!name || !price) { Swal.showValidationMessage('กรุณากรอกชื่อและราคา'); return false; }

        return {
          menu_name: name,
          description: document.getElementById('swal-desc').value,
          price: price,
          image_url: imageSrc, // ส่งรูปเป็น Base64 หรือ URL
          restaurant_id: 3, // ⚠️ Hardcode ไว้ก่อน
          category: 'General'
        };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (menu) {
            await menuService.update(menu.menu_id, result.value);
            Swal.fire({ icon: 'success', title: 'แก้ไขสำเร็จ', timer: 1500, showConfirmButton: false });
          } else {
            await menuService.create(result.value);
            Swal.fire({ icon: 'success', title: 'เพิ่มเมนูสำเร็จ', timer: 1500, showConfirmButton: false });
          }
          fetchMenus();
        } catch (err) {
          Swal.fire('Error', 'บันทึกไม่สำเร็จ (รูปอาจจะใหญ่เกินไป)', 'error');
        }
      }
    });
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'ลบเมนูนี้?', text: "ไม่สามารถกู้คืนได้!", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'ลบเลย!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await menuService.delete(id);
        Swal.fire('ลบแล้ว!', '', 'success');
        fetchMenus();
      }
    });
  };

  return (
    <div className="p-6 md:p-10 animate-fade-in-up pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
            <h1 className="text-4xl font-extrabold text-gray-800 flex items-center gap-3">
                จัดการเมนูอาหาร <span className="text-orange-500">🥗</span>
            </h1>
            <p className="text-gray-500 mt-2">เพิ่มความน่ากินด้วยรูปภาพสวยๆ</p>
        </div>
        <button onClick={() => openMenuModal()} className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition transform hover:-translate-y-1 font-bold">
          <Plus size={24} /> เพิ่มเมนูใหม่
        </button>
      </div>

      {isLoading ? (
          <div className="text-center py-20 text-gray-400 animate-pulse">กำลังโหลดเมนู...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {menus.map((menu) => (
            <div key={menu.menu_id} className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group flex flex-col cursor-pointer" onClick={() => openMenuModal(menu)}>
                
                {/* 🖼️ ส่วนแสดงรูปภาพ */}
                <div className="h-56 relative overflow-hidden bg-gray-100">
                <img 
                    src={menu.image_url || `https://placehold.co/600x400?text=No+Image`}
                    alt={menu.menu_name} 
                    className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                    onError={(e) => { e.target.onerror=null; e.target.src = "https://placehold.co/600x400?text=No+Image"; }}
                />
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-full text-lg font-extrabold text-orange-600 shadow-sm z-10">
                    ฿{Number(menu.price).toLocaleString()}
                </div>
                {/* Overlay แก้ไข */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-center justify-center">
                     <Edit className="text-white opacity-0 group-hover:opacity-100 transition transform scale-0 group-hover:scale-125" size={48}/>
                </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="font-bold text-gray-800 text-xl mb-2 line-clamp-1">{menu.menu_name}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4 h-10">
                        {menu.description || "ไม่มีรายละเอียดเพิ่มเติม..."}
                    </p>
                </div>
                
                <div className="flex gap-3 mt-auto pt-4 border-t border-gray-50">
                    <button onClick={(e) => { e.stopPropagation(); openMenuModal(menu); }} className="flex-1 bg-blue-50 text-blue-600 py-2.5 rounded-xl font-semibold hover:bg-blue-600 hover:text-white transition flex justify-center items-center gap-2">
                         แก้ไข
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(menu.menu_id); }} className="flex-1 bg-red-50 text-red-600 py-2.5 rounded-xl font-semibold hover:bg-red-600 hover:text-white transition flex justify-center items-center gap-2">
                         ลบ
                    </button>
                </div>
                </div>
            </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default ManageMenu;