import { useEffect, useState } from 'react';
import { shopService } from '../../services/endpoints'; // เช็ค path ให้ถูกนะ
import Swal from 'sweetalert2';
import { Plus, Edit, Trash2, MapPin, Phone } from 'lucide-react';

const ManageShops = () => {
  const [shops, setShops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchShops(); }, []);

  const fetchShops = async () => {
    setIsLoading(true);
    try {
      const res = await shopService.getAll();
      setShops(res.data || []); 
    } catch (error) { console.error(error); }
    setIsLoading(false);
  };

  // 🔥 Popup จัดการร้านค้า + อัปโหลดรูป (Code ชุดนี้สำคัญ!)
  const openShopModal = (shop = null) => {
    Swal.fire({
      title: `<span class="text-2xl font-bold text-gray-800">${shop ? '✏️ แก้ไขร้านค้า' : '🏪 เพิ่มร้านค้าใหม่'}</span>`,
      html: `
        <div class="flex flex-col gap-4 text-left">
            
            <div class="relative w-full h-56 bg-gray-100 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 group cursor-pointer shadow-inner" 
                 onclick="document.getElementById('swal-shop-file').click()">
                <img id="preview-shop-img" src="${shop?.image_url || 'https://placehold.co/600x400?text=Upload+Shop+Image'}" 
                     class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                     onerror="this.src='https://placehold.co/600x400?text=No+Image'">
                
                <div class="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                    <span class="text-white text-3xl mb-2">📷</span>
                    <span class="text-white font-bold bg-black/50 px-3 py-1 rounded-full text-sm">คลิกเพื่อเปลี่ยนรูปร้าน</span>
                </div>
            </div>
            <input type="file" id="swal-shop-file" class="hidden" accept="image/*">

            <div>
                <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">ชื่อร้านค้า</label>
                <input id="swal-name" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 font-bold text-gray-800" 
                       placeholder="ชื่อร้าน..." value="${shop?.restaurant_name || ''}">
            </div>

            <div class="grid grid-cols-2 gap-4">
                 <div>
                    <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">เบอร์โทร</label>
                    <input id="swal-phone" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500" 
                           placeholder="08x-xxx-xxxx" value="${shop?.phone || ''}">
                 </div>
                 <div>
                    <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">ที่อยู่ / สาขา</label>
                    <input id="swal-address" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500" 
                           placeholder="เช่น หน้าม.พะเยา" value="${shop?.address || ''}">
                 </div>
            </div>

            <div>
                <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">คำอธิบายร้าน</label>
                <textarea id="swal-desc" rows="2" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 resize-none" 
                          placeholder="ร้านนี้ขายอะไร...">${shop?.menu_description || ''}</textarea>
            </div>
        </div>
      `,
      width: '550px',
      showCancelButton: true,
      confirmButtonText: 'บันทึกข้อมูล',
      confirmButtonColor: '#f97316',
      focusConfirm: false,
      didOpen: () => {
          // 🛠️ Script แปลงไฟล์รูปเป็น Base64
          const fileInput = document.getElementById('swal-shop-file');
          const preview = document.getElementById('preview-shop-img');
          
          fileInput.addEventListener('change', () => {
              const file = fileInput.files[0];
              if (file) {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                      preview.src = e.target.result; // แสดงรูปตัวอย่าง
                  };
                  reader.readAsDataURL(file); // แปลงเป็น Base64 ส่งให้ Backend
              }
          });
      },
      preConfirm: () => {
        const name = document.getElementById('swal-name').value;
        const imageSrc = document.getElementById('preview-shop-img').src;

        if (!name) { Swal.showValidationMessage('กรุณากรอกชื่อร้าน'); return false; }

        // ✅ ส่งค่า image_url ไปให้ Backend
        return {
          restaurant_name: name,
          address: document.getElementById('swal-address').value,
          phone: document.getElementById('swal-phone').value,
          menu_description: document.getElementById('swal-desc').value,
          image_url: imageSrc // <--- ตัวสำคัญที่ Backend ต้องเอาไปลง DB
        };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (shop) {
            await shopService.update(shop.restaurant_id, result.value); // เช็คชื่อ ID ร้านให้ตรงกับ Backend นะ (restaurant_id หรือ id)
            Swal.fire({ icon: 'success', title: 'แก้ไขสำเร็จ', timer: 1500, showConfirmButton: false });
          } else {
            await shopService.create(result.value);
            Swal.fire({ icon: 'success', title: 'สร้างร้านสำเร็จ', timer: 1500, showConfirmButton: false });
          }
          fetchShops();
        } catch (err) {
          console.error(err);
          Swal.fire('Error', 'บันทึกไม่สำเร็จ', 'error');
        }
      }
    });
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'ลบร้านค้านี้?', text: "ข้อมูลเมนูในร้านจะหายไปด้วยนะ!", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'ลบเลย!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await shopService.delete(id);
        Swal.fire('ลบแล้ว!', '', 'success');
        fetchShops();
      }
    });
  };

  return (
    <div className="p-6 md:p-10 animate-fade-in-up pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
            <h1 className="text-4xl font-extrabold text-gray-800 flex items-center gap-3">
                จัดการร้านค้า <span className="text-orange-500">🏪</span>
            </h1>
            <p className="text-gray-500 mt-2">บริหารจัดการร้านอาหารในระบบ</p>
        </div>
        <button onClick={() => openShopModal()} className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg font-bold">
          <Plus size={24} /> เพิ่มร้านใหม่
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {shops.map((shop) => (
          <div key={shop.restaurant_id} className="bg-white rounded-2xl shadow-lg overflow-hidden group cursor-pointer border border-gray-100"
               onClick={() => openShopModal(shop)}>
            
            {/* แสดงรูปร้าน */}
            <div className="h-48 overflow-hidden bg-gray-200 relative">
                <img src={shop.image_url || 'https://placehold.co/600x400?text=No+Image'} 
                     alt={shop.restaurant_name} 
                     className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
                     onError={(e) => {e.target.onerror=null; e.target.src="https://placehold.co/600x400?text=Error"}}/>
                <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1">
                    <MapPin size={12} className="text-orange-500"/> {shop.address || '-'}
                </div>
            </div>

            <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-1">{shop.restaurant_name}</h3>
                <p className="text-gray-500 text-sm line-clamp-2 h-10">{shop.menu_description || 'ไม่มีคำอธิบาย'}</p>
                
                <div className="mt-4 pt-4 border-t flex justify-end gap-2">
                     <button onClick={(e) => {e.stopPropagation(); openShopModal(shop)}} className="p-2 text-blue-500 bg-blue-50 rounded-lg hover:bg-blue-100"><Edit size={18}/></button>
                     <button onClick={(e) => {e.stopPropagation(); handleDelete(shop.restaurant_id)}} className="p-2 text-red-500 bg-red-50 rounded-lg hover:bg-red-100"><Trash2 size={18}/></button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageShops;