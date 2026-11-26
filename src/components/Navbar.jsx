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
    { id: 'landing', label: 'หน้าแรก', shortLabel: 'หน้าแรก', icon: 'fa-house' },
    { id: 'map', label: 'แผนที่ประเมินราคา', shortLabel: 'แผนที่', icon: 'fa-map-location-dot' },
    { id: 'dashboard', label: 'แดชบอร์ดวิเคราะห์ข้อมูล', shortLabel: 'แดชบอร์ด', icon: 'fa-chart-column' },
    { id: 'about', label: 'เกี่ยวกับโครงการ', shortLabel: 'โครงการ', icon: 'fa-users' },
  ];

  return (
    <header className="sticky top-0 z-[700] bg-[#10231D] text-[#F4F7F2] border-b border-[#183D2B] shadow-lg w-full shrink-0">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        {/* 1. Brand Logo */}
        <button
          onClick={() => setActivePage('landing')}
          className="flex items-center gap-2 sm:gap-3 text-left group focus:outline-none min-w-0 shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#183D2B] border border-[#16834A] flex items-center justify-center shadow-inner group-hover:border-[#A3E635] transition-colors shrink-0 p-0.5 overflow-hidden">
            <img
              src="/tidinai-logo.png"
              alt="@TidinAI Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-sm sm:text-lg tracking-tight text-[#F4F7F2] truncate">
                @Tidin<span className="text-[#A3E635]">AI</span>
              </span>
              <span className="hidden lg:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#183D2B] text-[#A3E635] border border-[#16834A]/50 shrink-0">
                LightGBM Engine
              </span>
            </div>
            <p className="text-[10.5px] text-[#F4F7F2]/70 hidden xl:block truncate">
              ที่-ที่ดิน-เอไอ · ระบบประเมินราคาที่ดินอัจฉริยะกรุงเทพมหานคร
            </p>
          </div>
        </button>

        {/* 2. Center Navigation Links (4 Tabs: หน้าแรก | แผนที่ | แดชบอร์ด | โครงการ) */}
        <nav className="flex items-center gap-1 bg-[#183D2B]/80 p-1 rounded-xl border border-[#16834A]/30 order-3 md:order-2 w-full md:w-auto justify-center">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex-1 md:flex-initial px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs lg:text-sm font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#65A30D] text-[#F4F7F2] shadow-md font-semibold'
                    : 'text-[#F4F7F2]/80 hover:text-[#A3E635] hover:bg-[#10231D]/50'
                }`}
              >
                <i
                  className={`fa-solid ${item.icon} text-[11px] sm:text-xs ${
                    isActive ? 'text-[#A3E635]' : 'text-[#16834A]'
                  }`}
                ></i>
                <span className="hidden lg:inline">{item.label}</span>
                <span className="inline lg:hidden">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* 3. Right Controls: Role Switcher & Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2 order-2 md:order-3 shrink-0">
          {/* Role Switcher Pill */}
          <div className="flex items-center bg-[#183D2B] p-0.5 sm:p-1 rounded-xl border border-[#16834A]/40">
            <button
              onClick={() => onSelectRole('citizen')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10.5px] sm:text-xs font-medium transition-all flex items-center gap-1 whitespace-nowrap ${
                role === 'citizen'
                  ? 'bg-[#16834A] text-[#F4F7F2] shadow'
                  : 'text-[#F4F7F2]/70 hover:text-[#F4F7F2]'
              }`}
              title="โหมดประชาชนทั่วไป (ใช้งานได้ทันทีไม่ต้องล็อกอิน)"
            >
              <i className="fa-solid fa-user text-[10px]"></i>
              <span className="hidden xl:inline">บุคคลทั่วไป</span>
              <span className="inline xl:hidden">ทั่วไป</span>
            </button>
            <button
              onClick={() => onSelectRole('investor')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10.5px] sm:text-xs font-medium transition-all flex items-center gap-1 whitespace-nowrap ${
                role === 'investor'
                  ? 'bg-[#65A30D] text-[#F4F7F2] shadow font-semibold'
                  : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
              }`}
              title="โหมดนายทุนและธุรกิจอสังหาริมทรัพย์ (วิเคราะห์ทำเล & ราคาอนาคต)"
            >
              <i className="fa-solid fa-briefcase text-[#A3E635] text-[10px]"></i>
              <span className="hidden xl:inline">โหมดนักลงทุน</span>
              <span className="inline xl:hidden">นักลงทุน</span>
              {!user && <i className="fa-solid fa-lock text-[9px] opacity-80"></i>}
            </button>
          </div>

          {/* User Authentication Button */}
          {user ? (
            <div className="flex items-center gap-1.5 bg-[#183D2B] px-2 sm:px-3 py-1 rounded-xl border border-[#A3E635]/40 max-w-[145px] sm:max-w-none">
              <div className="w-6 h-6 rounded-full bg-[#65A30D] flex items-center justify-center text-xs font-bold text-[#F4F7F2] shrink-0">
                {user.full_name ? user.full_name.charAt(0) : 'I'}
              </div>
              <div className="hidden xl:block text-left min-w-0">
                <div className="text-xs font-semibold text-[#A3E635] leading-none truncate max-w-[125px]">
                  {user.full_name}
                </div>
                <div className="text-[10px] text-[#F4F7F2]/70 leading-tight">
                  Investor Pro Verified
                </div>
              </div>
              <button
                onClick={onLogout}
                className="ml-0.5 text-xs text-[#F4F7F2]/70 hover:text-red-400 transition-colors px-1 shrink-0"
                title="ออกจากระบบ"
              >
                <i className="fa-solid fa-right-from-bracket"></i>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-[11px] sm:text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md border border-[#A3E635]/30 whitespace-nowrap shrink-0"
            >
              <i className="fa-solid fa-user-shield text-[#A3E635]"></i>
              <span className="hidden sm:inline">เข้าสู่ระบบนักลงทุน</span>
              <span className="inline sm:hidden">เข้าสู่ระบบ</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
