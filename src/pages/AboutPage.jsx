import React from 'react';

export default function AboutPage({ onEnterMap }) {
  const members = [
    {
      id: '66080240',
      name: 'นายวรเดช อาจวิชัย',
      role: 'Project Lead · Full-Stack & Spatial Engineering Lead',
      models: 'Linear Regression (OLS), Ridge & Lasso Regularization',
      responsibility:
        'ออกแบบสถาปัตยกรรมระบบ @TidinAI, อัลกอริทึมถอดรหัสพิกัดระวาง L7018 UTM Zone 47N, ระบบฐานข้อมูล Dual-Mode และการเชื่อมต่อ Frontend-Backend API',
      badge: 'System & Spatial Lead',
    },
    {
      id: '66092117',
      name: 'นายณัฐดนัย รอดมุ้ย',
      role: 'Data Pipeline & Tree Ensembles Lead',
      models: 'Random Forest Regressor & XGBoost Regressor',
      responsibility:
        'พัฒนาไปป์ไลน์การบูรณาการข้อมูลเวกเตอร์ภายนอก (สถานีรถไฟฟ้า ถนนสายหลัก ผังเมืองรวม กทม.) และการวิเคราะห์ความทนทานต่อค่าผิดปกติ (Outlier Robustness)',
      badge: 'GIS & Bagging Lead',
    },
    {
      id: '66078688',
      name: 'นางสาวจิตติมา โอภาพ',
      role: 'AI Production Model & Gradient Boosting Lead',
      models: 'LightGBM Regressor (Production Model) & CatBoost',
      responsibility:
        'พัฒนาและปรับจูนโมเดลหลัก LightGBM Regressor (R² = 85.0%, MAPE 41.10%) สำหรับให้บริการประเมินราคาที่ดินและจำลองสถานการณ์อนาคตแบบ Real-time',
      badge: 'Production AI Lead',
    },
  ];

  const sdgs = [
    {
      code: 'SDG 9',
      title: 'Industry, Innovation and Infrastructure',
      desc: 'ยกระดับข้อมูลเปิดภาครัฐ (Open Government Data) ด้วยเทคโนโลยี AI และระบบสารสนเทศภูมิศาสตร์ให้ใช้งานได้จริงในเศรษฐกิจดิจิทัล',
      icon: 'fa-microchip',
    },
    {
      code: 'SDG 11',
      title: 'Sustainable Cities and Communities',
      desc: 'สนับสนุนการวางผังเมืองและการพัฒนาพื้นที่รอบสถานีขนส่งมวลชน (Transit-Oriented Development: TOD) อย่างสมดุล',
      icon: 'fa-city',
    },
    {
      code: 'SDG 16',
      title: 'Peace, Justice and Strong Institutions',
      desc: 'สร้างความโปร่งใสในการเข้าถึงราคากลางที่ดินอย่างเท่าเทียม ลดความเหลื่อมล้ำของข้อมูลระหว่างประชาชนและนายทุน',
      icon: 'fa-scale-balanced',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7F2] text-[#10231D]">
      {/* Hero Header */}
      <section className="bg-[#10231D] text-[#F4F7F2] py-12 border-b-4 border-[#16834A]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 text-center space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#183D2B] border border-[#16834A] text-xs font-bold uppercase tracking-widest text-[#A3E635]">
            SENIOR PROJECT · ACADEMIC YEAR 2570
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            เกี่ยวกับโครงการ <span className="text-[#A3E635]">@TidinAI</span> และคณะผู้จัดทำ
          </h1>
          <p className="text-sm sm:text-base text-[#F4F7F2]/80 max-w-3xl mx-auto leading-relaxed">
            โครงการพัฒนาระบบประเมินราคาที่ดินอัจฉริยะในเขตกรุงเทพมหานครด้วย Machine Learning และการวิเคราะห์เชิงพื้นที่
            (Bangkok Smart Land Valuation System)
          </p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* 1. Team Members Section */}
        <section className="space-y-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#16834A]">
              DEVELOPMENT TEAM
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10231D] mt-1">
              คณะผู้จัดทำโครงงานปริญญานิพนธ์
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {members.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border-2 border-[#183D2B]/15 hover:border-[#16834A] shadow-md hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="bg-[#10231D] text-[#F4F7F2] p-5 border-b border-[#16834A]/40">
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#183D2B] text-[#A3E635] text-[11px] font-bold border border-[#16834A]">
                        รหัส {m.id}
                      </span>
                      <span className="text-[11px] text-[#F4F7F2]/70 font-semibold">{m.badge}</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-[#F4F7F2]">{m.name}</h3>
                    <p className="text-xs text-[#A3E635] font-medium mt-0.5">{m.role}</p>
                  </div>

                  <div className="p-5 space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F4F7F2] border border-[#16834A]/20">
                      <div className="font-bold text-[#183D2B]">โมเดลที่รับผิดชอบใน Phase 4:</div>
                      <div className="text-[#16834A] font-semibold mt-0.5">{m.models}</div>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{m.responsibility}</p>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                  <span>วิชาโครงงานวิศวกรรม/วิทยาการคอมพิวเตอร์</span>
                  <i className="fa-solid fa-circle-check text-[#16834A]"></i>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Background & Architecture Summary */}
        <section className="bg-[#10231D] text-[#F4F7F2] rounded-2xl p-6 sm:p-8 border border-[#16834A] shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#A3E635]">
                WHY @TIDINAI WAS BUILT
              </span>
              <h3 className="text-2xl font-extrabold">
                ทำไมแพลตฟอร์ม @TidinAI ถึงตอบโจทย์การใช้งานจริงเหนือกว่าระบบเดิม?
              </h3>
              <p className="text-xs sm:text-sm text-[#F4F7F2]/80 leading-relaxed">
                ระบบค้นหาราคาประเมินของภาครัฐในปัจจุบันกำหนดให้ผู้ค้นหาต้องทราบเลขที่โฉนดหรือเลขระวางที่ดินล่วงหน้า
                และปรับปรุงราคาเพียงรอบละ 4 ปี ทำให้ไม่สะท้อนมูลค่าศักยภาพทำเลที่เปลี่ยนแปลงตามโครงข่ายรถไฟฟ้าสายใหม่
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                <div className="bg-[#183D2B] p-4 rounded-xl border border-[#16834A]/40">
                  <div className="font-bold text-[#A3E635] mb-1">
                    1. ไม่ต้องใช้เลขโฉนดแม้แต่ใบเดียว
                  </div>
                  <p className="text-[#F4F7F2]/80">
                    ใช้การปักหมุดและวาดกรอบบนแผนที่จริง แปลงพิกัดสู่ระบบ UTM Zone 47N และสกัดฟีเจอร์รอบด้านอัตโนมัติ
                  </p>
                </div>
                <div className="bg-[#183D2B] p-4 rounded-xl border border-[#16834A]/40">
                  <div className="font-bold text-[#A3E635] mb-1">
                    2. ขับเคลื่อนด้วย LightGBM เดี่ยวประสิทธิภาพสูง
                  </div>
                  <p className="text-[#F4F7F2]/80">
                    ประหยัดหน่วยความจำ ประมวลผลไวในระดับมิลลิวินาที รองรับทั้งการประเมินราคาปัจจุบันและจำลองราคาอนาคต
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#183D2B] rounded-2xl p-5 border border-[#A3E635]/40 space-y-3 text-xs">
              <div className="font-bold text-sm text-[#A3E635] border-b border-[#16834A]/40 pb-2">
                สถาปัตยกรรมเทคโนโลยี (Production Tech Stack)
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#10231D]">
                <span className="text-[#F4F7F2]/70">Frontend Framework:</span>
                <span className="font-bold">React 18 + Vite + Tailwind CSS + Leaflet</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#10231D]">
                <span className="text-[#F4F7F2]/70">Backend API Server:</span>
                <span className="font-bold">FastAPI (Python 3.12) + Uvicorn</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#10231D]">
                <span className="text-[#F4F7F2]/70">AI Valuation Engine:</span>
                <span className="font-bold text-[#A3E635]">LightGBM Regressor (R² 0.850)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#10231D]">
                <span className="text-[#F4F7F2]/70">Spatial Indexing:</span>
                <span className="font-bold">PyProj UTM 47N + Shapely Geodesic</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#F4F7F2]/70">Database Architecture:</span>
                <span className="font-bold text-[#A3E635]">Supabase PostgreSQL + SQLite Fallback</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. UN SDGs Alignment */}
        <section className="space-y-5">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#16834A]">
              SUSTAINABLE DEVELOPMENT GOALS
            </span>
            <h3 className="text-2xl font-extrabold text-[#10231D] mt-1">
              ความสอดคล้องกับเป้าหมายการพัฒนาที่ยั่งยืน (UN SDGs)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {sdgs.map((s) => (
              <div
                key={s.code}
                className="bg-white p-5 rounded-2xl border border-[#183D2B]/15 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-lg bg-[#10231D] text-[#A3E635] text-xs font-extrabold">
                    {s.code}
                  </span>
                  <i className={`fa-solid ${s.icon} text-xl text-[#16834A]`}></i>
                </div>
                <h4 className="font-bold text-base text-[#10231D]">{s.title}</h4>
                <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="text-center pb-6">
          <button
            onClick={() => onEnterMap('citizen')}
            className="px-8 py-4 rounded-2xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-extrabold text-sm sm:text-base shadow-xl inline-flex items-center gap-3 transition-all"
          >
            <i className="fa-solid fa-map-location-dot text-[#A3E635]"></i>
            <span>เริ่มต้นใช้งานระบบแผนที่ประเมินราคา @TidinAI</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
