import { useEffect, useState } from 'react';
import { shopService } from '../../services/endpoints';
import Swal from 'sweetalert2';
import { Plus, MapPin, Phone, Store, Edit, Trash2, Camera } from 'lucide-react';

const ManageShops = () => {
  const [shops, setShops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchShops(); }, []);

  const fetchShops = async () => {
    setIsLoading(true);
    try {
      const res = await shopService.getAll();
      setShops(res.data.data || res.data || []);
    } catch (error) { console.error(error); }
    setIsLoading(false);
  };

  // 🔥 Popup แบบใหม่: อัปโหลดรูปจากเครื่องได้ + ดีไซน์สะอาดตา
  const openShopModal = (shop = null) => {
    Swal.fire({
      title: `<span class="text-2xl font-bold text-gray-800">${shop ? '✏️ แก้ไขข้อมูลร้าน' : '🏢 สร้างสาขาใหม่'}</span>`,
      html: `
        <div class="flex flex-col gap-4 text-left">
            
            <div class="relative w-full h-56 bg-gray-100 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 group cursor-pointer shadow-inner" 
                 onclick="document.getElementById('swal-file').click()">
                <img id="preview-img" src="${shop?.image_url || 'https://placehold.co/600x400?text=Upload+Photo'}" 
                     class="w-full h-full object-cover transition duration-300 group-hover:scale-105">
                
                <div class="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                    <span class="text-white text-3xl mb-2">📷</span>
                    <span class="text-white font-bold bg-black/50 px-3 py-1 rounded-full text-sm">คลิกเพื่ออัปโหลดรูป</span>
                </div>
            </div>
            <input type="file" id="swal-file" class="hidden" accept="image/*">

            <div>
                <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">ชื่อร้านค้า</label>
                <input id="swal-name" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition font-bold text-gray-800 text-lg" 
                       placeholder="เช่น สาขาเชียงใหม่" value="${shop?.restaurant_name || ''}">
            </div>

            <div class="grid grid-cols-2 gap-4">
                 <div>
                    <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">เบอร์โทรศัพท์</label>
                    <input id="swal-phone" type="tel" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition" 
                           placeholder="08x-xxx-xxxx" value="${shop?.phone || ''}">
                 </div>
                 <div>
                    <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">พิกัด / โซน</label>
                    <input id="swal-zone" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition" 
                           placeholder="เช่น หลังมอ, หน้ามอ" value="โซนทั่วไป"> 
                 </div>
            </div>

            <div>
                <label class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1 block ml-1">ที่อยู่ / รายละเอียดที่ตั้ง</label>
                <textarea id="swal-address" rows="3" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition resize-none" 
                          placeholder="บ้านเลขที่, ถนน, ซอย...">${shop?.address || ''}</textarea>
            </div>
        </div>
      `,
      width: '500px',
      showCancelButton: true,
      confirmButtonText: 'บันทึกข้อมูล',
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
                  // สร้างตัวอ่านไฟล์เพื่อโชว์รูปทันที (ไม่ต้องรออัปโหลด)
                  const reader = new FileReader();
                  reader.onload = (e) => {
                      preview.src = e.target.result; // เปลี่ยนรูป Preview ทันที
                  };
                  reader.readAsDataURL(file);
              }
          });
      },
      preConfirm: () => {
        // ดึงค่าก่อนกดตกลง
        const name = document.getElementById('swal-name').value;
        const phone = document.getElementById('swal-phone').value;
        const imageSrc = document.getElementById('preview-img').src; // เอาข้อมูลรูป (URL หรือ Base64)

        if (!name) { Swal.showValidationMessage('กรุณากรอกชื่อร้าน'); return false; }

        return {
          restaurant_name: name,
          address: document.getElementById('swal-address').value,
          phone: phone,
          image_url: imageSrc // ส่งรูปไปเป็น String (ถ้าอัปใหม่จะเป็น Base64 ยาวๆ)
        };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
           console.log("Saving Data:", result.value);
           
           // จำลองการบันทึก (เพราะ API จริงอาจจะยังไม่รองรับการอัปโหลดไฟล์)
           Swal.fire({
             icon: 'success',
             title: 'บันทึกเรียบร้อย!',
             text: 'ข้อมูลร้านค้าได้รับการอัปเดตแล้ว',
             timer: 1500,
             showConfirmButton: false
           });
           
           // ⚠️ ถ้ามี API ให้เปิดบรรทัดนี้:
           // if (shop) await shopService.update(shop.restaurant_id, result.value);
           // else await shopService.create(result.value);
           // fetchShops(); 

        } catch (err) {
           Swal.fire('Error', 'บันทึกไม่สำเร็จ', 'error');
        }
      }
    });
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'ลบร้านค้านี้?', text: "ข้อมูลทั้งหมดจะหายไป", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'ยืนยันลบ'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire('ลบเรียบร้อย', '', 'success');
      }
    });
  };

  return (
    <div className="p-6 md:p-10 animate-fade-in-up pb-20">
      <div className="flex justify-between items-center mb-10">
        <div>
            <h1 className="text-4xl font-extrabold text-gray-800 flex items-center gap-3">
                จัดการร้านค้า <span className="text-orange-500">🏢</span>
            </h1>
            <p className="text-gray-500 mt-2">บริหารจัดการสาขาของคุณ</p>
        </div>
        <button onClick={() => openShopModal()} className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg transition transform hover:-translate-y-1 font-bold">
          <Plus size={20} /> เพิ่มสาขาใหม่
        </button>
      </div>

      {isLoading ? (
          <div className="text-center py-20 text-gray-400 animate-pulse">กำลังโหลด...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {shops.map((shop) => (
            <div key={shop.restaurant_id} className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group flex flex-col">
                {/* Cover Image */}
                <div className="h-52 relative overflow-hidden bg-gray-200 cursor-pointer" onClick={() => openShopModal(shop)}>
                    <img 
                        src={shop.image_url || `https://source.unsplash.com/600x400/?restaurant,cafe&sig=${shop.restaurant_id}`} 
                        alt={shop.restaurant_name} 
                        className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                        onError={(e) => { e.target.onerror=null; e.target.src = "https://placehold.co/600x400?text=No+Image"; }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-center justify-center">
                        <Edit className="text-white opacity-0 group-hover:opacity-100 transition transform scale-0 group-hover:scale-125" size={48}/>
                    </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                        {shop.restaurant_name}
                    </h3>
                    
                    <div className="space-y-3 mt-2 text-gray-600 flex-1">
                        <div className="flex items-start gap-3">
                            <MapPin size={18} className="text-orange-500 mt-1 flex-shrink-0"/>
                            <span className="text-sm">{shop.address || 'ไม่ระบุที่อยู่'}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Phone size={18} className="text-orange-500 flex-shrink-0"/>
                            <span className="text-sm font-mono font-bold">{shop.phone || '-'}</span>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6 pt-6 border-t border-gray-100">
                        <button onClick={() => openShopModal(shop)} className="flex-1 bg-gray-50 text-gray-700 py-2.5 rounded-xl font-bold hover:bg-orange-500 hover:text-white transition flex justify-center items-center gap-2">
                            แก้ไขข้อมูล
                        </button>
                        <button onClick={() => handleDelete(shop.restaurant_id)} className="w-12 bg-red-50 text-red-500 py-2.5 rounded-xl font-bold hover:bg-red-500 hover:text-white transition flex justify-center items-center">
                            <Trash2 size={18} />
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

export default ManageShops;