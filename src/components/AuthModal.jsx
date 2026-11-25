import React, { useEffect, useState } from 'react';
import { api } from '../api';

// คอมโพเนนต์วาด Mockup QR Code คมชัดด้วย SVG พร้อมโลโก้ ThaID ตรงกลาง
function MockThaIDQrCode() {
  // ตาราง 21x21 มาตรฐาน QR Code Version 1
  const size = 21;
  const isFinderPattern = (r, c) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const isCenterLogoArea = (r, c) => r >= 8 && r <= 12 && c >= 8 && c <= 12;

  const isDarkModule = (r, c) => {
    if (isCenterLogoArea(r, c)) return false;
    // วาดกรอบ Finder Pattern 3 มุม
    const checkFinder = (fr, fc) => {
      const dr = r - fr;
      const dc = c - fc;
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    };
    const tl = checkFinder(0, 0);
    if (tl !== null) return tl;
    const tr = checkFinder(0, size - 7);
    if (tr !== null) return tr;
    const bl = checkFinder(size - 7, 0);
    if (bl !== null) return bl;

    // เว้นขอบขาวรอบ Finder
    if (isFinderPattern(r, c) || (r === 7 && c < 8) || (c === 7 && r < 8)) return false;

    // Timing pattern
    if (r === 6 || c === 6) return (r + c) % 2 === 0;

    // ลวดลายข้อมูล QR แบบ Deterministic
    return ((r * 17 + c * 31 + r * c * 7) % 11) < 6;
  };

  const modules = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isDarkModule(r, c)) {
        modules.push(
          <rect
            key={`${r}_${c}`}
            x={c * 8 + 8}
            y={r * 8 + 8}
            width="7.2"
            height="7.2"
            rx="1.5"
            fill="#071247"
          />
        );
      }
    }
  }

  return (
    <div className="relative inline-flex items-center justify-center p-3 bg-white rounded-2xl border-4 border-[#A3E635] shadow-2xl">
      <svg width="184" height="184" viewBox="0 0 184 184" className="block">
        <rect width="184" height="184" rx="10" fill="#ffffff" />
        {modules}
      </svg>
      {/* โลโก้ ThaID ตรงกลาง QR Code */}
      <div className="absolute w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-lg bg-[#071247] flex items-center justify-center">
        <img
          src="/thaid-logo.jpg"
          alt="ThaID"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showThaIdQrStep, setShowThaIdQrStep] = useState(false);
  const [countdownSec, setCountdownSec] = useState(300); // 05:00 นาที
  const [refCode, setRefCode] = useState('THAID-2570-8841');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // นับเวลาถอยหลังสำหรับหน้าจอสแกน QR Code ThaID
  useEffect(() => {
    if (!showThaIdQrStep) return;
    setCountdownSec(300);
    setRefCode(`THAID-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`);
    const timer = setInterval(() => {
      setCountdownSec((prev) => (prev > 1 ? prev - 1 : 300));
    }, 1000);
    return () => clearInterval(timer);
  }, [showThaIdQrStep]);

  if (!isOpen) return null;

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // ปุ่ม "เข้าสู่ระบบด้วย ThaID" ในแท็บ Login -> เด้ง Popup ว่าเร็วๆ นี้ ยังไม่เปิดใช้งานในเวอร์ชันทดสอบ
  const handleThaIdLoginClick = () => {
    const Swal = window.Swal;
    if (Swal) {
      Swal.fire({
        title: 'เข้าสู่ระบบด้วยแอปพลิเคชัน ThaID',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding-top:4px;">
            <img src="/thaid-logo.jpg" alt="ThaID" style="width:78px;height:78px;border-radius:18px;border:2px solid #facc15;box-shadow:0 6px 18px rgba(0,0,0,0.45);object-fit:cover;" />
            <div style="font-size:14px;color:#F4F7F2;line-height:1.65;text-align:center;">
              <strong style="color:#A3E635;font-size:15px;">เร็วๆ นี้ — ยังไม่เปิดใช้งานในเวอร์ชันทดสอบ</strong><br/>
              ระบบเชื่อมต่อ OAuth 2.0 กับแอปพลิเคชัน <strong>ThaID (กรมการปกครอง)</strong> อยู่ระหว่างขั้นตอนการขออนุมัติสิทธิ์สำหรับใช้งานจริง<br/>
              <span style="color:#F4F7F2;opacity:0.75;font-size:12.5px;">ในเวอร์ชันทดสอบ กรุณาเข้าสู่ระบบด้วยอีเมลและรหัสผ่าน หรือทดลองระบบเชื่อมต่อ ThaID QR ได้ที่แท็บ "สมัครสมาชิก"</span>
            </div>
          </div>
        `,
        background: '#10231D',
        color: '#F4F7F2',
        confirmButtonColor: '#65A30D',
        confirmButtonText: 'รับทราบ',
      });
    } else {
      alert('เร็วๆ นี้ — ระบบเข้าสู่ระบบด้วย ThaID ยังไม่เปิดใช้งานในเวอร์ชันทดสอบ');
    }
  };

  // เมื่อกดปุ่ม Submit ในฟอร์ม
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // กรณีสมัครสมาชิก (Register): เมื่อกรอกข้อมูลครบแล้วกด "ยืนยันการลงทะเบียน" ให้เปิดหน้า Mockup เชื่อมต่อ ThaID QR Code ก่อน
    if (mode === 'register' && !showThaIdQrStep) {
      setShowThaIdQrStep(true);
      return;
    }

    // กรณี Login ปกติ
    setLoading(true);
    try {
      const res = await api.login(email, password);
      localStorage.setItem('tidinai_token', res.access_token);
      localStorage.setItem('tidinai_user', JSON.stringify(res.user));
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'ไม่สามารถยืนยันตัวตนได้ กรุณาตรวจสอบอีเมลและรหัสผ่าน');
    } finally {
      setLoading(false);
    }
  };

  // เมื่อผู้ใช้กดปุ่ม "ยืนยันแล้ว" ในหน้า Mockup QR Code ThaID -> สมัครสมาชิกและเข้าสู่ระบบสำเร็จทันที
  const handleConfirmThaIdQr = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.register(email, password, fullName, companyName);
      localStorage.setItem('tidinai_token', res.access_token);
      localStorage.setItem('tidinai_user', JSON.stringify(res.user));
      setShowThaIdQrStep(false);
      onAuthSuccess(res.user);
      onClose();

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: 'ยืนยันตัวตนด้วย ThaID และลงทะเบียนสำเร็จ!',
          html: `
            <div style="font-size:13.5px;color:#F4F7F2;line-height:1.6;">
              ระบบได้เชื่อมโยงการยืนยันตัวตนดิจิทัล <strong style="color:#facc15;">ThaID</strong> เข้ากับบัญชี <strong style="color:#A3E635;">${res.user.full_name}</strong> เรียบร้อยแล้ว
            </div>
          `,
          background: '#10231D',
          color: '#F4F7F2',
          confirmButtonColor: '#65A30D',
          confirmButtonText: 'เข้าใช้งานโหมดนักลงทุนทันที',
          timer: 2800,
        });
      }
    } catch (err) {
      setShowThaIdQrStep(false);
      setError(err.message || 'ไม่สามารถลงทะเบียนได้ กรุณาตรวจสอบข้อมูลอีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#10231D] text-[#F4F7F2] border border-[#16834A] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#183D2B] px-6 py-4 border-b border-[#16834A]/40 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase text-[#A3E635]">
              INVESTOR & BUSINESS PORTAL
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#F4F7F2] mt-0.5">
              {showThaIdQrStep
                ? 'เชื่อมต่อและยืนยันตัวตนด้วย ThaID'
                : mode === 'login'
                ? 'เข้าสู่ระบบสำหรับนักลงทุนและธุรกิจ'
                : 'ลงทะเบียนบัญชีนักลงทุนใหม่'}
            </h3>
            <p className="text-xs text-[#F4F7F2]/75 mt-1">
              {showThaIdQrStep
                ? 'สแกน QR Code ด้วยแอปพลิเคชัน ThaID เพื่อยืนยันตัวตนนักลงทุน'
                : 'ยืนยันตัวตนเพื่อเข้าถึงเครื่องมือเปรียบเทียบทำเล คัดกรองที่ดิน และจำลองราคาอนาคต'}
            </p>
          </div>
          <button
            onClick={() => {
              setShowThaIdQrStep(false);
              onClose();
            }}
            className="text-[#F4F7F2]/60 hover:text-[#A3E635] text-lg px-2"
            title="ปิดหน้าต่าง"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* ================================================================ */}
          {/* STEP 2 OF REGISTER: MOCKUP THAID QR CODE SCAN & INSTANT CONFIRM */}
          {/* ================================================================ */}
          {showThaIdQrStep ? (
            <div className="space-y-4 text-center">
              {/* ThaID Brand Header Banner */}
              <div className="bg-[#071247] border border-[#facc15]/60 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left shadow-inner">
                <div className="flex items-center gap-3">
                  <img
                    src="/thaid-logo.jpg"
                    alt="ThaID Logo"
                    className="w-11 h-11 rounded-xl border border-[#facc15] object-cover shrink-0"
                  />
                  <div>
                    <div className="text-xs font-extrabold text-[#facc15] flex items-center gap-1.5">
                      <span>เชื่อมต่อระบบพิสูจน์และยืนยันตัวตนทางดิจิทัล</span>
                    </div>
                    <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                      แอปพลิเคชัน <strong className="text-white">ThaID</strong> (กรมการปกครอง กระทรวงมหาดไทย)
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-[#facc15] text-[10px] font-bold shrink-0">
                  DOPA KYC
                </span>
              </div>

              {/* Mockup QR Code Box */}
              <div className="py-1 flex flex-col items-center space-y-2.5">
                <MockThaIDQrCode />
                <div className="text-xs font-semibold text-[#A3E635]">
                  สแกน QR Code เพื่อเชื่อมโยงบัญชี: <span className="text-[#F4F7F2]">{fullName || email}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#F4F7F2]/75 bg-[#183D2B] px-3.5 py-1.5 rounded-full border border-[#16834A]/40">
                  <span>
                    รหัสอ้างอิง: <strong className="text-[#A3E635] font-mono">{refCode}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    หมดอายุใน: <strong className="text-[#facc15] font-mono">{formatTimer(countdownSec)}</strong>
                  </span>
                </div>
              </div>

              {/* Action Buttons: ยืนยันแล้ว (สำเร็จทันที) & ย้อนกลับ */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleConfirmThaIdQr}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-extrabold text-sm transition-all shadow-xl border border-[#A3E635]/60 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span>กำลังบันทึกบัญชีและเชื่อมต่อ ThaID...</span>
                  ) : (
                    <>
                      <i className="fa-solid fa-circle-check text-[#A3E635] text-base"></i>
                      <span>ยืนยันแล้ว (ดำเนินการลงทะเบียนสำเร็จทันที)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowThaIdQrStep(false)}
                  disabled={loading}
                  className="w-full py-2 rounded-xl bg-[#183D2B] hover:bg-[#183D2B]/70 text-[#F4F7F2]/75 text-xs font-semibold transition-all"
                >
                  ← ย้อนกลับไปแก้ไขข้อมูลการสมัคร
                </button>
              </div>
            </div>
          ) : (
            /* ============================================================== */
            /* NORMAL LOGIN / REGISTER FORM                                   */
            /* ============================================================== */
            <>
              {/* Mode Tabs */}
              <div className="grid grid-cols-2 gap-2 bg-[#183D2B] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    mode === 'login'
                      ? 'bg-[#65A30D] text-[#F4F7F2] shadow'
                      : 'text-[#F4F7F2]/70 hover:text-[#F4F7F2]'
                  }`}
                >
                  เข้าสู่ระบบ (Login)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    mode === 'register'
                      ? 'bg-[#65A30D] text-[#F4F7F2] shadow'
                      : 'text-[#F4F7F2]/70 hover:text-[#F4F7F2]'
                  }`}
                >
                  สมัครสมาชิก (Register)
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-900/50 border border-red-500 text-xs text-red-200 flex items-center gap-2">
                  <i className="fa-solid fa-circle-exclamation text-red-400"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs text-[#F4F7F2]/80 mb-1">
                        ชื่อ-นามสกุลผู้ใช้งาน *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="เช่น คุณกิตติพงศ์ วงศ์วัฒนา"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] placeholder-[#F4F7F2]/35 focus:outline-none focus:border-[#A3E635]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#F4F7F2]/80 mb-1">
                        ชื่อบริษัท / องค์กร / ประเภทนักลงทุน
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="เช่น นักลงทุนอสังหาริมทรัพย์ / บริษัทพัฒนาที่ดิน"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] placeholder-[#F4F7F2]/35 focus:outline-none focus:border-[#A3E635]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-[#F4F7F2]/80 mb-1">อีเมล (Email) *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="กรอกอีเมลของคุณ เช่น name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] placeholder-[#F4F7F2]/35 focus:outline-none focus:border-[#A3E635]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#F4F7F2]/80 mb-1">รหัสผ่าน (Password) *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านของคุณ"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] placeholder-[#F4F7F2]/35 focus:outline-none focus:border-[#A3E635]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <span>กำลังตรวจสอบข้อมูล...</span>
                  ) : (
                    <>
                      <span>
                        {mode === 'login' ? 'เข้าสู่ระบบโหมดนักลงทุน' : 'ยืนยันการลงทะเบียน (เชื่อมต่อ ThaID)'}
                      </span>
                      <i className="fa-solid fa-arrow-right"></i>
                    </>
                  )}
                </button>
              </form>

              {/* ปุ่ม "เข้าสู่ระบบด้วย ThaID" ในแท็บเข้าสู่ระบบ (Login) */}
              {mode === 'login' && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-3 text-[11px] text-[#F4F7F2]/50">
                    <div className="flex-1 h-[1px] bg-[#183D2B]" />
                    <span>หรือยืนยันตัวตนดิจิทัลภาครัฐ</span>
                    <div className="flex-1 h-[1px] bg-[#183D2B]" />
                  </div>

                  <button
                    type="button"
                    onClick={handleThaIdLoginClick}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#071247] hover:bg-[#0c1d6b] text-white font-bold text-xs sm:text-sm transition-all shadow-lg border border-[#facc15]/60 flex items-center justify-center gap-3 group"
                  >
                    <img
                      src="/thaid-logo.jpg"
                      alt="ThaID"
                      className="w-7 h-7 rounded-lg border border-[#facc15] object-cover"
                    />
                    <span>เข้าสู่ระบบด้วย ThaID</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#facc15]/20 text-[#facc15] border border-[#facc15]/40 font-semibold">
                      DOPA Digital ID
                    </span>
                  </button>
                </div>
              )}
            </>
          )}

          <div className="pt-2.5 border-t border-[#183D2B] flex items-center justify-between text-[11px] text-[#F4F7F2]/65">
            <span>
              <i className="fa-solid fa-shield-halved text-[#16834A] mr-1.5"></i>
              ระบบรักษาความปลอดภัยบัญชีนักลงทุน @TidinAI
            </span>
            <span>ประชาชนทั่วไปใช้งานได้โดยไม่ต้องล็อกอิน</span>
          </div>
        </div>
      </div>
    </div>
  );
}
