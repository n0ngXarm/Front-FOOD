import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Store, Utensils, Settings, LogOut, Sun, Moon, UserCircle, Clock, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';

const AdminLayout = () => {
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  // สร้างเวลา Login ครั้งแรกแค่ครั้งเดียวตอนโหลดหน้าเว็บ
  const [loginTime] = useState(new Date()); 

  const toggleTheme = () => setDarkMode(!darkMode);

  // นาฬิกาเดินจริง
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    // 🔴 แก้ไข: เพิ่ม h-screen และ overflow-hidden ที่ตัวแม่สุด เพื่อคุม Scroll
    <div className={`flex h-screen overflow-hidden transition-colors duration-500 font-sans ${darkMode ? 'text-white' : 'text-slate-800'}`}>
      
      {/* 🌌 Animated Background */}
      <div className="fixed inset-0 -z-10 bg-slate-900">
        <div className={`absolute inset-0 transition-opacity duration-1000 ${darkMode ? 'opacity-100' : 'opacity-0'}`}
             style={{ background: 'linear-gradient(-45deg, #0f172a, #1e1b4b, #312e81, #0f172a)', backgroundSize: '400% 400%', animation: 'gradientBG 15s ease infinite' }}></div>
        <div className={`absolute inset-0 transition-opacity duration-1000 ${darkMode ? 'opacity-0' : 'opacity-100'}`}
             style={{ background: 'linear-gradient(-45deg, #f8fafc, #e2e8f0, #cbd5e1, #f1f5f9)', backgroundSize: '400% 400%', animation: 'gradientBG 15s ease infinite' }}></div>
      </div>
      
      <style>{`
        @keyframes gradientBG { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        .glass-panel { background: ${darkMode ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.85)'}; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}; }
        .nav-item-active { background: linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%); color: white; box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4); }
        
        /* ✅ CSS Scrollbar Customization */
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${darkMode ? '#475569' : '#cbd5e1'}; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: ${darkMode ? '#64748b' : '#94a3b8'}; }
      `}</style>

      {/* 📋 Sidebar (เมนูข้าง) */}
      <aside className={`w-72 flex-shrink-0 flex flex-col justify-between p-4 m-4 rounded-2xl glass-panel transition-all duration-300 shadow-2xl z-20`}>
        <div>
          {/* Logo & System Name */}
          <div className="flex items-center gap-3 px-2 py-4 mb-6 border-b border-slate-500/20 pb-6">
             <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg text-white font-black text-2xl">
               A
             </div>
             <div>
               <h1 className="font-bold text-lg tracking-tight leading-none">ADMIN PORTAL</h1>
               <p className={`text-[10px] uppercase tracking-widest mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Management System</p>
             </div>
          </div>

          {/* User Info Section */}
          <div className={`mb-6 p-4 rounded-xl border flex flex-col gap-2 ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'}`}>
              <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-green-400 to-blue-500 p-[2px]">
                      <div className={`w-full h-full rounded-full flex items-center justify-center ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                          <UserCircle size={24} className="text-blue-500"/>
                      </div>
                  </div>
                  <div className="overflow-hidden">
                      <h3 className="font-bold text-sm truncate">คุณพิสิษ์ฐ์พงษ์</h3>
                      <div className="flex items-center gap-1 text-xs text-green-500 font-medium">
                          <ShieldCheck size={10}/> ผู้ดูแลระบบ (Admin)
                      </div>
                  </div>
              </div>
              <div className={`text-[10px] flex justify-between items-center pt-2 border-t ${darkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <span className="flex items-center gap-1"><Clock size={10}/> เข้าใช้งาน:</span>
                  <span className="font-mono">{loginTime.toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            <p className={`px-4 text-[10px] font-bold uppercase tracking-widest mb-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Main Menu</p>
            <NavItem to="/admin/dashboard" icon={<LayoutDashboard size={18}/>} label="ภาพรวมระบบ (Dashboard)" active={location.pathname.includes('dashboard')} darkMode={darkMode} />
            <NavItem to="/admin/shops" icon={<Store size={18}/>} label="จัดการร้านค้า (Shops)" active={location.pathname.includes('shops')} darkMode={darkMode} />
            <NavItem to="/admin/menus" icon={<Utensils size={18}/>} label="จัดการเมนู (Menus)" active={location.pathname.includes('menus')} darkMode={darkMode} />
            
            <p className={`px-4 text-[10px] font-bold uppercase tracking-widest mt-6 mb-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>System</p>
            <NavItem to="/admin/settings" icon={<Settings size={18}/>} label="ตั้งค่าบัญชี (Settings)" active={location.pathname.includes('settings')} darkMode={darkMode} />
          </nav>
        </div>

        {/* Footer Actions */}
        <div>
           <div className={`mb-4 px-4 py-2 rounded-lg text-center border ${darkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                <p className="text-[10px] text-slate-400 uppercase">Current Time</p>
                <p className="text-xl font-mono font-bold tracking-widest">{currentTime.toLocaleTimeString('th-TH')}</p>
           </div>

           <button onClick={toggleTheme} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl mb-2 transition-all border ${darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
              <span className="text-sm font-medium flex items-center gap-2">{darkMode ? <Moon size={16}/> : <Sun size={16}/>} {darkMode ? 'Dark Mode' : 'Light Mode'}</span>
              <div className={`w-8 h-4 rounded-full relative transition-colors ${darkMode ? 'bg-blue-600' : 'bg-slate-300'}`}>
                  <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all shadow-sm ${darkMode ? 'left-4.5' : 'left-0.5'}`}></div>
              </div>
           </button>
           <button className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-bold text-sm border border-transparent hover:border-red-500/20`}>
              <LogOut size={18}/> ออกจากระบบ
           </button>
        </div>
      </aside>

      {/* 🖥️ Main Content Area (แก้ปัญหา Scroll ตรงนี้!) */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden p-4 pl-0">
        <div className="flex-1 rounded-2xl glass-panel shadow-2xl overflow-hidden flex flex-col relative">
           
           {/* Header Bar เล็กๆ ด้านบนเนื้อหา */}
           <div className={`h-14 flex items-center justify-between px-6 border-b flex-shrink-0 ${darkMode ? 'border-slate-700/50 bg-slate-900/20' : 'border-slate-200/50 bg-white/40'}`}>
              <span className="text-xs font-medium opacity-50">Admin Panel &gt; {location.pathname.split('/').pop().toUpperCase()}</span>
              <div className="flex gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
              </div>
           </div>

           {/* ✅ ส่วนเนื้อหาที่ Scroll ได้จริง (overflow-y-auto ต้องอยู่ที่นี่) */}
           <div className="flex-1 overflow-y-auto p-6 md:p-10 scroll-smooth">
              <Outlet context={{ darkMode }} />
           </div>
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ to, icon, label, active, darkMode }) => (
  <Link to={to} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group mb-1 ${active ? 'nav-item-active' : (darkMode ? 'hover:bg-slate-700/50 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900')}`}>
    <span className={`transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</span>
    <span className="text-sm font-medium">{label}</span>
  </Link>
);

export default AdminLayout;