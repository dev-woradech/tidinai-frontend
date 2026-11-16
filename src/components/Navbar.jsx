import React from 'react';

export default function Navbar({
  activePage,
  setActivePage,
  role,
  onSelectRole,
  user,
  onOpenAuth,
  onLogout,
}) {
  const navItems = [
    { id: 'landing', label: 'หน้าแรก', sub: 'ภาพรวมและทรัพยากร', icon: 'fa-chart-pie' },
    { id: 'map', label: 'แผนที่ประเมินราคา', sub: 'Interactive GIS Map', icon: 'fa-map-location-dot' },
    { id: 'about', label: 'เกี่ยวกับโครงการ', sub: 'ทีมผู้จัดทำ & ที่มา', icon: 'fa-users' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#10231D] text-[#F4F7F2] border-b border-[#183D2B] shadow-lg">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          onClick={() => setActivePage('landing')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-[#183D2B] border border-[#16834A] flex items-center justify-center shadow-inner group-hover:bg-[#16834A] transition-colors">
            <i className="fa-solid fa-layer-group text-[#A3E635] text-lg"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-[#F4F7F2]">
                @Tidin<span className="text-[#A3E635]">AI</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#183D2B] text-[#A3E635] border border-[#16834A]/50">
                LightGBM Engine
              </span>
            </div>
            <p className="text-[11px] text-[#F4F7F2]/70 hidden md:block">
              ที่-ที่ดิน-เอไอ · ระบบประเมินราคาที่ดินอัจฉริยะกรุงเทพมหานคร
            </p>
          </div>
        </button>

        {/* Center Navigation Links */}
        <nav className="flex items-center gap-1 sm:gap-2 bg-[#183D2B]/70 p-1 rounded-xl border border-[#16834A]/30">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#65A30D] text-[#F4F7F2] shadow-md font-semibold'
                    : 'text-[#F4F7F2]/80 hover:text-[#A3E635] hover:bg-[#10231D]/50'
                }`}
              >
                <i className={`fa-solid ${item.icon} ${isActive ? 'text-[#A3E635]' : 'text-[#16834A]'}`}></i>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Role Switcher & Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Role Switcher Pill */}
          <div className="flex items-center bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40">
            <button
              onClick={() => onSelectRole('citizen')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                role === 'citizen'
                  ? 'bg-[#16834A] text-[#F4F7F2] shadow'
                  : 'text-[#F4F7F2]/70 hover:text-[#F4F7F2]'
              }`}
              title="โหมดประชาชนทั่วไป (ใช้งานได้ทันทีไม่ต้องล็อกอิน)"
            >
              <i className="fa-solid fa-user"></i>
              <span className="hidden lg:inline">บุคคลทั่วไป</span>
            </button>
            <button
              onClick={() => onSelectRole('investor')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                role === 'investor'
                  ? 'bg-[#65A30D] text-[#F4F7F2] shadow font-semibold'
                  : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
              }`}
              title="โหมดนายทุนและธุรกิจอสังหาริมทรัพย์ (วิเคราะห์ทำเล & ราคาอนาคต)"
            >
              <i className="fa-solid fa-briefcase text-[#A3E635]"></i>
              <span className="hidden lg:inline">โหมดนักลงทุน</span>
              {!user && <i className="fa-solid fa-lock text-[10px] opacity-80"></i>}
            </button>
          </div>

          {/* User Authentication Button */}
          {user ? (
            <div className="flex items-center gap-2 bg-[#183D2B] px-3 py-1.5 rounded-xl border border-[#A3E635]/40">
              <div className="w-6 h-6 rounded-full bg-[#65A30D] flex items-center justify-center text-xs font-bold text-[#F4F7F2]">
                {user.full_name ? user.full_name.charAt(0) : 'I'}
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-semibold text-[#A3E635] leading-none">
                  {user.full_name}
                </div>
                <div className="text-[10px] text-[#F4F7F2]/70 leading-tight">
                  Investor Pro Verified
                </div>
              </div>
              <button
                onClick={onLogout}
                className="ml-1 text-xs text-[#F4F7F2]/70 hover:text-red-400 transition-colors"
                title="ออกจากระบบ"
              >
                <i className="fa-solid fa-right-from-bracket"></i>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shadow-md border border-[#A3E635]/30"
            >
              <i className="fa-solid fa-user-shield text-[#A3E635]"></i>
              <span className="hidden sm:inline">เข้าสู่ระบบนักลงทุน</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
