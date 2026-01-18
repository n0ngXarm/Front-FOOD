import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom'; // รับค่า darkMode
import Swal from 'sweetalert2';
import { User, MapPin, Lock, Save } from 'lucide-react';
import api from '../../services/api'; // เรียก axios instance ของคุณ

const Settings = () => {
  const { darkMode } = useOutletContext();
  
  // State จำลอง (ของจริงดึงจาก API)
  const [profile, setProfile] = useState({
    id: 1, // สมมติ ID admin
    fullname: 'Pisitpong (Admin)',
    address: '123 Tech Valley, Chiang Mai',
    password: ''
  });

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
        // ยิง API ไปอัปเดต (ต้องสร้าง Backend ตามข้อ 1 ก่อน)
        await api.put('/users/update', profile);
        
        Swal.fire({
            icon: 'success',
            title: 'Saved!',
            text: 'Your profile has been updated.',
            background: darkMode ? '#1e293b' : '#fff',
            color: darkMode ? '#fff' : '#000'
        });
    } catch (error) {
        Swal.fire('Error', 'Update failed', 'error');
    }
  };

  return (
    <div className="animate-fade-in-up max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-slate-800'}`}>Settings ⚙️</h1>
        <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Manage your account preferences and security.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Profile Card */}
        <div className="md:col-span-1">
            <div className={`p-6 rounded-2xl flex flex-col items-center text-center border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'}`}>
                <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 p-1 mb-4 shadow-lg shadow-purple-500/20">
                    <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
                        <User size={40} className="text-white"/>
                    </div>
                </div>
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{profile.fullname}</h2>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Administrator</p>
                
                <div className={`mt-6 w-full py-2 px-3 rounded-lg text-xs font-mono break-all ${darkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
                    ID: 8f92-xx-2291
                </div>
            </div>
        </div>

        {/* Right Column: Edit Form */}
        <div className="md:col-span-2 space-y-6">
            
            {/* Personal Information */}
            <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'}`}>
                <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                    <User size={18} className="text-blue-500"/> Personal Information
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Full Name</label>
                        <input type="text" name="fullname" value={profile.fullname} onChange={handleChange}
                            className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none transition ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`} />
                    </div>
                    <div>
                        <label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Address</label>
                        <textarea name="address" rows="3" value={profile.address} onChange={handleChange}
                            className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none transition ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}></textarea>
                    </div>
                </div>
            </div>

            {/* Security */}
            <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'}`}>
                <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                    <Lock size={18} className="text-orange-500"/> Security
                </h3>
                
                <div>
                    <label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>New Password</label>
                    <input type="password" name="password" placeholder="Leave blank to keep current password" value={profile.password} onChange={handleChange}
                        className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-orange-500 outline-none transition ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`} />
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
                <button onClick={handleSave} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 transition transform hover:-translate-y-1">
                    <Save size={20}/> Save Changes
                </button>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;