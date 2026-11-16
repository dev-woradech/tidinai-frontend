import React, { useState } from 'react';
import { api } from '../api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('investor@tidinai.com');
  const [password, setPassword] = useState('tidinai2570');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let res;
      if (mode === 'login') {
        res = await api.login(email, password);
      } else {
        res = await api.register(email, password, fullName, companyName);
      }
      localStorage.setItem('tidinai_token', res.access_token);
      localStorage.setItem('tidinai_user', JSON.stringify(res.user));
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'ไม่สามารถยืนยันตัวตนได้');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.demoLogin();
      localStorage.setItem('tidinai_token', res.access_token);
      localStorage.setItem('tidinai_user', JSON.stringify(res.user));
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'ไม่สามารถเข้าสู่ระบบบัญชีตัวอย่างได้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#10231D] text-[#F4F7F2] border border-[#16834A] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#183D2B] px-6 py-5 border-b border-[#16834A]/40 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase text-[#A3E635]">
              INVESTOR & BUSINESS PORTAL
            </span>
            <h3 className="text-xl font-bold text-[#F4F7F2] mt-0.5">
              {mode === 'login' ? 'เข้าสู่ระบบสำหรับนักลงทุนและธุรกิจ' : 'ลงทะเบียนบัญชีนักลงทุนใหม่'}
            </h3>
            <p className="text-xs text-[#F4F7F2]/75 mt-1">
              ยืนยันตัวตนเพื่อเข้าถึงเครื่องมือเปรียบเทียบทำเล คัดกรองที่ดิน และจำลองราคาอนาคต
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#F4F7F2]/60 hover:text-[#A3E635] text-lg px-2"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* 1-Click Demo Login for Presentation */}
          <div className="bg-[#183D2B]/90 border border-[#A3E635]/50 rounded-xl p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#A3E635] flex items-center gap-1.5">
                  <i className="fa-solid fa-bolt"></i>
                  สำหรับอาจารย์กรรมการ / ทดสอบระบบด่วน
                </div>
                <div className="text-[11px] text-[#F4F7F2]/80 mt-0.5">
                  คลิกเดียวเข้าใช้งานบัญชีนักลงทุนตัวอย่างพร้อมพอร์ตที่ดินทันที
                </div>
              </div>
              <button
                type="button"
                onClick={handleQuickDemo}
                disabled={loading}
                className="px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#65A30D] text-[#10231D] hover:text-[#F4F7F2] font-bold text-xs transition-all shrink-0 shadow"
              >
                Demo Login →
              </button>
            </div>
          </div>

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
                  ? 'bg-[#65A30D] text-[#F4F7F2]'
                  : 'text-[#F4F7F2]/70 hover:text-[#F4F7F2]'
              }`}
            >
              เข้าสู่ระบบ (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setEmail('');
                setPassword('');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-[#65A30D] text-[#F4F7F2]'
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

          <form onSubmit={handleSubmit} className="space-y-3">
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
                    className="w-full px-3.5 py-2 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] focus:outline-none focus:border-[#A3E635]"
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
                    className="w-full px-3.5 py-2 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] focus:outline-none focus:border-[#A3E635]"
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
                placeholder="investor@tidinai.com"
                className="w-full px-3.5 py-2 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#F4F7F2]/80 mb-1">รหัสผ่าน (Password) *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-sm text-[#F4F7F2] focus:outline-none focus:border-[#A3E635]"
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
                  <span>{mode === 'login' ? 'เข้าสู่ระบบโหมดนักลงทุน' : 'ยืนยันการลงทะเบียน'}</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-[#183D2B] flex items-center justify-between text-[11px] text-[#F4F7F2]/60">
            <span>
              <i className="fa-solid fa-database text-[#16834A] mr-1"></i>
              Dual-Mode DB (Supabase / Local SQLite)
            </span>
            <span>ประชาชนทั่วไปใช้งานได้โดยไม่ต้องล็อกอิน</span>
          </div>
        </div>
      </div>
    </div>
  );
}
