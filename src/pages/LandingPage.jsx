import React from 'react';

export default function LandingPage({
  overview,
  onEnterMap,
  onJumpDistrict,
  onOpenDashboard,
}) {
  const res = overview?.resources || {
    total_bkk_parcels_geocoded: 2254890,
    active_master_parcels: 282161,
    cadastral_sheets: 1284,
    bts_mrt_stations: 173,
    major_road_segments: 4311,
    bma_zoning_polygons: 605,
    spatial_features_count: 12,
  };

  const ai = overview?.ai_engine || {
    model_name: 'LightGBM Regressor (Single Production Engine)',
    r2_score: 0.8499,
    r2_percent: 84.99,
    mae_baht_sqwah: 14819.35,
    mape_percent: 41.10,
    inference_latency_ms: 8.4,
    test_set_size: 43646,
    feature_importance_pct: {
      dist_bts_mrt_m: 19.8,
      UTM_Northing: 14.5,
      UTM_Easting: 13.9,
      dist_major_road_m: 13.2,
      parcels_in_sheet: 11.4,
      estimated_avg_plot_size_sqwah: 9.8,
      zoning_far: 7.6,
      zoning_zone: 5.2,
    },
  };

  const districts = overview?.districts_overview || [
    {
      district: 'บางรัก',
      tier: 'Tier 1: ศูนย์กลางธุรกิจชั้นใน (CBD)',
      parcel_count: 12818,
      share_pct: 4.5,
      avg_price_sqwah: 261531,
      median_price_sqwah: 220000,
      price_range: '160,000 – 350,000',
      max_price_sqwah: 1000000,
      avg_wqs: 82.4,
      highlight: 'ศูนย์กลางการเงิน-สีลม-สาทร รถไฟฟ้าหนาแน่น อาคารสูง FAR สูงสุด',
      center: { lat: 13.7262, lon: 100.5238, zoom: 15 },
    },
    {
      district: 'จตุจักร',
      tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)',
      parcel_count: 55096,
      share_pct: 19.5,
      avg_price_sqwah: 73555,
      median_price_sqwah: 65000,
      price_range: '45,000 – 90,000',
      max_price_sqwah: 350000,
      avg_wqs: 68.5,
      highlight: 'ศูนย์กลางระบบราง สถานีกลางกรุงเทพอภิวัฒน์ พาณิชยกรรมและคอนโดมิเนียม',
      center: { lat: 13.8285, lon: 100.5597, zoom: 14 },
    },
    {
      district: 'บางแค',
      tier: 'Tier 3: เมืองขยายตัว (Suburban Expansion)',
      parcel_count: 89810,
      share_pct: 31.8,
      avg_price_sqwah: 27118,
      median_price_sqwah: 25000,
      price_range: '20,000 – 32,000',
      max_price_sqwah: 200000,
      avg_wqs: 49.2,
      highlight: 'ย่านที่อยู่อาศัยแนวราบฝั่งธนบุรี เติบโตตามแนว MRT สายสีน้ำเงินและถนนกาญจนาภิเษก',
      center: { lat: 13.7098, lon: 100.4042, zoom: 13 },
    },
    {
      district: 'หนองจอก',
      tier: 'Tier 4: ชานเมืองเกษตรกรรม (Rural Fringe)',
      parcel_count: 124437,
      share_pct: 44.1,
      avg_price_sqwah: 7180,
      median_price_sqwah: 5500,
      price_range: '2,600 – 9,000',
      max_price_sqwah: 35000,
      avg_wqs: 24.8,
      highlight: 'แปลงที่ดินขนาดใหญ่ พื้นที่สีเขียวอนุรักษ์ชนบทและเกษตรกรรม ราคาเข้าถึงง่าย',
      center: { lat: 13.8556, lon: 100.8625, zoom: 12 },
    },
  ];

  const featureThaiNames = {
    dist_bts_mrt_m: 'ระยะห่างสถานีรถไฟฟ้า BTS/MRT',
    dist_major_road_m: 'ระยะห่างโครงข่ายถนนสายหลัก',
    UTM_Northing: 'พิกัดภูมิศาสตร์แนวเหนือ-ใต้ (UTM N)',
    UTM_Easting: 'พิกัดภูมิศาสตร์แนวตะวันออก-ตก (UTM E)',
    parcels_in_sheet: 'ความหนาแน่นแปลงที่ดินในระวาง',
    estimated_avg_plot_size_sqwah: 'ขนาดแปลงที่ดินเฉลี่ยในย่าน (ตร.ว.)',
    zoning_far: 'สัดส่วนพื้นที่อาคารรวมต่อที่ดิน (FAR)',
    zoning_osr: 'อัตราส่วนพื้นที่ว่างตามผังเมือง (OSR)',
    zoning_zone: 'โซนสีผังเมืองรวม กทม.',
    nearest_road_type: 'ลำดับชั้นถนน (Highway Class)',
    ADM2_TH: 'เขตการปกครอง (District)',
    urban_tier_th: 'ระดับบริบทการพัฒนาเมือง (Urban Tier)',
  };

  return (
    <div className="min-h-screen bg-[#F4F7F2] text-[#10231D]">
      {/* ==================================================================== */}
      {/* 1. HERO SECTION                                                      */}
      {/* ==================================================================== */}
      <section className="bg-[#10231D] text-[#F4F7F2] relative overflow-hidden border-b-4 border-[#16834A]">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, #16834A 0%, transparent 45%), radial-gradient(circle at 80% 70%, #65A30D 0%, transparent 50%)',
          }}
        />

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 lg:py-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Main Value Proposition */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#183D2B] border border-[#16834A] text-xs font-bold tracking-wider uppercase text-[#A3E635]">
                <i className="fa-solid fa-satellite-dish"></i>
                <span>PROPERTY ANALYTICS · AUTOMATED VALUATION MODEL (AVM)</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight text-[#F4F7F2]">
                @Tidin<span className="text-[#A3E635]">AI</span>{' '}
                <span className="text-xl sm:text-3xl font-semibold text-[#F4F7F2]/90 block mt-2">
                  บริการประเมินราคาที่ดินอัจฉริยะและวิเคราะห์ศักยภาพทำเล กทม.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#F4F7F2]/80 leading-relaxed max-w-2xl">
                ทลายข้อจำกัดของระบบราชการเดิมที่ต้องใช้เลขโฉนดและรอรอบประเมินนานถึง 4 ปี —{' '}
                <strong className="text-[#A3E635]">
                  “แค่เปิดแผนที่ จิ้มหมุดหรือวาดกรอบแปลงที่ดินตรงไหน ก็รู้ราคากลางและคำนวณ ไร่-งาน-ตารางวา ได้ทันที”
                </strong>{' '}
                ขับเคลื่อนด้วยโมเดลปัญญาประดิษฐ์ <strong className="text-[#F4F7F2]">LightGBM Regressor</strong>{' '}
                ที่ผสานข้อมูลรถไฟฟ้า ถนนสายหลัก และผังเมืองรวม กทม. แบบ Real-time
              </p>

              {/* Dual-Role Call to Action Card */}
              <div className="bg-[#183D2B]/90 border border-[#16834A]/60 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-w-2xl">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold tracking-widest uppercase text-[#A3E635]">
                      DATA-DRIVEN VALUATION PLATFORM
                    </div>
                    <div className="text-base sm:text-lg font-bold text-[#F4F7F2]">
                      เลือกโหมดการเข้าใช้งานตามวัตถุประสงค์ของคุณ
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#10231D] text-[#A3E635] text-xs font-semibold border border-[#16834A]/50 shrink-0">
                    ไม่ต้องใช้โฉนด
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => onEnterMap('citizen')}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-bold text-sm sm:text-base transition-all shadow-lg flex items-center justify-between group"
                  >
                    <span className="flex items-center gap-2.5">
                      <i className="fa-solid fa-location-dot text-[#A3E635]"></i>
                      <span>ประเมินราคาที่ดินทั่วไป</span>
                    </span>
                    <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </button>

                  <button
                    onClick={() => onEnterMap('investor')}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#10231D] hover:bg-[#16834A]/30 text-[#F4F7F2] font-bold text-sm sm:text-base transition-all border border-[#A3E635]/60 flex items-center justify-between group"
                  >
                    <span className="flex items-center gap-2.5">
                      <i className="fa-solid fa-chart-line text-[#A3E635]"></i>
                      <span>เครื่องมือวิเคราะห์ธุรกิจ</span>
                    </span>
                    <i className="fa-solid fa-arrow-right text-[#A3E635] group-hover:translate-x-1 transition-transform"></i>
                  </button>
                </div>

                {/* Quick Banner to Dedicated Visualization Dashboard */}
                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#10231D]/90 hover:bg-[#10231D] text-[#A3E635] border border-[#16834A]/60 text-xs sm:text-sm font-bold flex items-center justify-between transition-all group"
                  >
                    <span className="flex items-center gap-2">
                      <i className="fa-solid fa-chart-column text-[#A3E635]"></i>
                      <span>📊 เปิดแดชบอร์ดวิเคราะห์ข้อมูลเชิงภาพขนาดใหญ่ (Visualization Dashboard)</span>
                    </span>
                    <span className="text-[11px] text-[#F4F7F2]/80 group-hover:text-[#A3E635]">
                      Plotmap · Bar Chart · Bubble →
                    </span>
                  </button>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#16834A]/30 text-[11px] text-[#F4F7F2]/80">
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-circle-check text-[#A3E635]"></i>
                    <span>จิ้มหมุดรู้ราคาใน 0.01 วินาที</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-circle-check text-[#A3E635]"></i>
                    <span>วาดกรอบคำนวณ ไร่-งาน-วา</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-circle-check text-[#A3E635]"></i>
                    <span>พยากรณ์ช่วงราคาอนาคต 10 ปี</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Executive Platform Status Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#183D2B] border border-[#16834A] rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-[#16834A]/40 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      SYSTEM ENGINE DASHBOARD
                    </span>
                    <h2 className="text-lg font-bold text-[#F4F7F2]">
                      สถานะความพร้อมของฐานข้อมูลและ AI
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#16834A]/30 border border-[#A3E635] text-[#A3E635] text-xs font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#A3E635] animate-ping"></span>
                    ONLINE
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#10231D] p-4 rounded-xl border border-[#16834A]/40">
                    <div className="text-xs text-[#F4F7F2]/70">แปลงที่ดินในระบบแม่บท</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#A3E635] mt-1">
                      {res.active_master_parcels.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[#F4F7F2]/60 mt-0.5">
                      แปลง (จาก {res.total_bkk_parcels_geocoded.toLocaleString()} แปลง กทม.)
                    </div>
                  </div>

                  <div className="bg-[#10231D] p-4 rounded-xl border border-[#16834A]/40">
                    <div className="text-xs text-[#F4F7F2]/70">ความแม่นยำ AI (LightGBM)</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#A3E635] mt-1">
                      {ai.r2_percent}%
                    </div>
                    <div className="text-[11px] text-[#F4F7F2]/60 mt-0.5">
                      R² Score บนชุดทดสอบ {ai.test_set_size.toLocaleString()} แปลง
                    </div>
                  </div>

                  <div className="bg-[#10231D] p-4 rounded-xl border border-[#16834A]/40">
                    <div className="text-xs text-[#F4F7F2]/70">โครงข่ายคมนาคมที่เชื่อมโยง</div>
                    <div className="text-lg sm:text-xl font-extrabold text-[#F4F7F2] mt-1">
                      {res.bts_mrt_stations}{' '}
                      <span className="text-xs font-normal text-[#A3E635]">สถานี BTS/MRT</span>
                    </div>
                    <div className="text-[11px] text-[#F4F7F2]/60 mt-0.5">
                      + {res.major_road_segments.toLocaleString()} เส้นทางถนนสายหลัก
                    </div>
                  </div>

                  <div className="bg-[#10231D] p-4 rounded-xl border border-[#16834A]/40">
                    <div className="text-xs text-[#F4F7F2]/70">ผังเมืองรวมและระวางที่ดิน</div>
                    <div className="text-lg sm:text-xl font-extrabold text-[#F4F7F2] mt-1">
                      {res.bma_zoning_polygons}{' '}
                      <span className="text-xs font-normal text-[#A3E635]">โซนสีผังเมือง</span>
                    </div>
                    <div className="text-[11px] text-[#F4F7F2]/60 mt-0.5">
                      ครอบคลุม {res.cadastral_sheets.toLocaleString()} แผ่นระวาง UTM
                    </div>
                  </div>
                </div>

                <div className="bg-[#10231D]/90 rounded-xl p-4 border border-[#65A30D]/50 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#A3E635] flex items-center gap-1.5">
                      <i className="fa-solid fa-microchip"></i>
                      Production AI: LightGBM Regressor
                    </span>
                    <span className="text-[#F4F7F2]/70">Latency ~{ai.inference_latency_ms} ms</span>
                  </div>
                  <p className="text-xs text-[#F4F7F2]/80 leading-relaxed">
                    ทำงานแบบ Single Production Engine ประหยัดทรัพยากรเซิร์ฟเวอร์สูงสุด ให้ค่า MAPE{' '}
                    <strong className="text-[#A3E635]">{ai.mape_percent}%</strong> (อันดับ 1 ในตระกูลโมเดลเดี่ยว)
                    และ MAE เฉลี่ย <strong className="text-[#F4F7F2]">{ai.mae_baht_sqwah.toLocaleString()} บาท/ตร.ว.</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 2. DISTRICT MARKET DASHBOARD (การ์ดสรุป 4 เขตตัวแทน คลิกบินไปแผนที่ได้) */}
      {/* ==================================================================== */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#16834A]">
              BANGKOK URBAN CONTINUUM VALUATION BENCHMARK
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10231D] mt-1">
              ภาพรวมฐานข้อมูลราคาประเมินที่ดินแยกตามบริบทเมือง (4 เขตตัวแทน)
            </h2>
            <p className="text-sm text-[#183D2B]/80 mt-1">
              สรุปข้อมูลราคาประเมินเฉลี่ย ช่วงราคากลาง และศักยภาพทำเลในฐานข้อมูล 282,161 แปลง คลิกที่การ์ดเพื่อเปิดสำรวจบนแผนที่ทันที
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onOpenDashboard && (
              <button
                onClick={onOpenDashboard}
                className="px-4 py-2.5 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-xs sm:text-sm font-bold flex items-center gap-2 shadow"
              >
                <i className="fa-solid fa-chart-column"></i>
                <span>เปิดแดชบอร์ดกราฟวิเคราะห์ข้อมูล</span>
              </button>
            )}
            <button
              onClick={() => onEnterMap('citizen')}
              className="px-4 py-2.5 rounded-xl bg-[#10231D] hover:bg-[#183D2B] text-[#A3E635] text-xs sm:text-sm font-bold flex items-center gap-2 shadow"
            >
              <i className="fa-solid fa-map"></i>
              <span>เปิดแผนที่ขนาดใหญ่ทั้งหมด</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {districts.map((d, idx) => (
            <div
              key={d.district}
              className="bg-white rounded-2xl border-2 border-[#183D2B]/15 hover:border-[#16834A] shadow-md hover:shadow-xl transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div>
                <div className="bg-[#10231D] text-[#F4F7F2] px-5 py-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                      {d.tier}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#F4F7F2] mt-0.5">
                      เขต{d.district}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#183D2B] border border-[#16834A] flex items-center justify-center text-[#A3E635] font-bold text-sm">
                    #{idx + 1}
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="bg-[#F4F7F2] rounded-xl p-3.5 border border-[#16834A]/25">
                    <div className="text-xs text-[#183D2B]/80 font-medium">
                      ราคาประเมินเฉลี่ย (บาท/ตารางวา)
                    </div>
                    <div className="text-2xl font-extrabold text-[#10231D] mt-0.5">
                      ฿{d.avg_price_sqwah.toLocaleString()}
                      <span className="text-xs font-normal text-[#183D2B]/70"> / ตร.ว.</span>
                    </div>
                    <div className="text-[11px] text-[#16834A] font-semibold mt-1">
                      มัธยฐาน: ฿{d.median_price_sqwah.toLocaleString()} · สูงสุด: ฿{d.max_price_sqwah.toLocaleString()}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-600">จำนวนแปลงในระบบ:</span>
                      <span className="font-bold text-[#10231D]">
                        {d.parcel_count.toLocaleString()} แปลง ({d.share_pct}%)
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-600">ช่วงราคามาตรฐาน (P25–P75):</span>
                      <span className="font-bold text-[#183D2B]">{d.price_range} บ.</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-600">ดัชนีเกรดทำเลเฉลี่ย (WQS):</span>
                      <span className="font-bold text-[#16834A]">{d.avg_wqs} / 100 คะแนน</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed">{d.highlight}</p>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  onClick={() => onJumpDistrict(d.district, d.center)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#183D2B] group-hover:bg-[#65A30D] text-[#F4F7F2] text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-location-crosshairs text-[#A3E635]"></i>
                  <span>สำรวจราคาที่ดินเขต{d.district}บนแผนที่</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. TWO TARGET ROLES & CAPABILITIES                                   */}
      {/* ==================================================================== */}
      <section className="bg-[#183D2B] text-[#F4F7F2] py-14 border-y border-[#16834A]/40">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#A3E635]">
              DUAL-PERSONA SYSTEM DESIGN
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              ออกแบบเฉพาะสำหรับ 2 กลุ่มผู้ใช้งานหลัก
            </h2>
            <p className="text-sm text-[#F4F7F2]/80 mt-2">
              แยกส่วนเครื่องมือและระดับความลึกของข้อมูลให้เหมาะสมกับทั้งประชาชนทั่วไปและกลุ่มนักลงทุนอสังหาริมทรัพย์
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            <div className="bg-[#10231D] rounded-2xl p-5 sm:p-8 border border-[#16834A] flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="px-3 py-1 rounded-full bg-[#16834A]/30 text-[#A3E635] text-[11px] sm:text-xs font-bold border border-[#16834A] leading-snug">
                    กลุ่มที่ 1 · ใช้งานฟรีไม่ต้องล็อกอิน (Guest Access)
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-[#183D2B] border border-[#16834A]/40 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-users text-base sm:text-lg text-[#16834A]"></i>
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#F4F7F2]">
                  👤 สำหรับบุคคลธรรมดา / ประชาชนทั่วไป
                </h3>
                <p className="text-xs sm:text-sm text-[#F4F7F2]/80 leading-relaxed">
                  เหมาะสำหรับผู้ซื้อ-ผู้ขายที่ดิน และประชาชนทั่วไปที่ต้องการตรวจสอบราคากลางเบื้องต้นอย่างรวดเร็วโดยไม่ต้องมีเอกสารสิทธิ์โฉนดที่ดินในมือ
                </p>

                <ul className="space-y-2.5 text-xs sm:text-sm pt-2">
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-map-pin text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>Interactive Pin & Predict:</strong> คลิกปักหมุดจุดใดก็ได้บนแผนที่เพื่อดูราคาประเมินต่อตารางวา (ทั้งฐานปี 2562 และราคาปรับปรุงปี 2569) พร้อมตีกรอบ 1 ตร.ว. ทันที
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-draw-polygon text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>วาดกรอบที่ดินคำนวณ ไร่-งาน-ตารางวา:</strong> ตีเส้นขอบเขตแปลงที่ดินบนภาพถ่ายดาวเทียม คำนวณเนื้อที่ไทยและมูลค่ารวมทั้งแปลงอัตโนมัติ
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-calculator text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>คำนวณค่าโอนและภาษีที่ดิน:</strong> ประมาณการค่าธรรมเนียมการโอน 2%, อากรแสตมป์ และภาษีที่ดินรายปีตามประเภทการใช้ประโยชน์
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-magnifying-glass-location text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>ค้นหาด้วยเลขที่ดิน / ระวาง:</strong> รองรับการค้นหาแปลงที่ดินจากเลขที่ดิน (LAND_NO) หรือรหัสระวาง UTM
                    </span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onEnterMap('citizen')}
                className="mt-6 w-full py-3.5 px-4 sm:px-5 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 shadow-lg overflow-hidden"
              >
                <span className="truncate">เข้าใช้งานโหมดประชาชนทั่วไปทันที</span>
                <i className="fa-solid fa-arrow-right shrink-0"></i>
              </button>
            </div>

            <div className="bg-[#10231D] rounded-2xl p-5 sm:p-8 border-2 border-[#A3E635]/70 flex flex-col justify-between relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="px-3 py-1 rounded-full bg-[#65A30D]/40 text-[#A3E635] text-[11px] sm:text-xs font-bold border border-[#A3E635]/60 leading-snug">
                    กลุ่มที่ 2 · ยืนยันตัวตนสำหรับธุรกิจ (Investor Pro Auth)
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-[#183D2B] border border-[#A3E635]/40 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-briefcase text-base sm:text-lg text-[#A3E635]"></i>
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#F4F7F2]">
                  💼 สำหรับกลุ่มนายทุน / นักลงทุนและธุรกิจอสังหาฯ
                </h3>
                <p className="text-xs sm:text-sm text-[#F4F7F2]/80 leading-relaxed">
                  เครื่องมือตัดสินใจเชิงกลยุทธ์สำหรับนักลงทุน นายหน้า และผู้พัฒนาโครงการ เพื่อค้นหาทำเลศักยภาพสูง เปรียบเทียบความคุ้มค่า และจำลองมูลค่าในอนาคต
                </p>

                <ul className="space-y-2.5 text-xs sm:text-sm pt-2">
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-scale-balanced text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>Multi-Pin Location Comparator:</strong> ปักหมุดเปรียบเทียบทำเล 2–3 จุดแบบเคียงข้างกัน พร้อมกราฟ Radar 5 มิติและการ์ดเจาะลึกคะแนน
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-filter-circle-dollar text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>Smart Undervalued Screener:</strong> คัดกรองแปลงที่ดินที่ราคาประเมินยังต่ำกว่าศักยภาพทำเลจริง ตามงบประมาณ ระยะรถไฟฟ้า และค่า FAR
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-wand-magic-sparkles text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>Future Price Confidence Interval (1–10 ปี) & What-If Simulator:</strong> พยากรณ์ช่วงราคาที่ดินล่วงหน้า 3–10 ปี (Conservative / Base / Optimistic) และจำลองราคาใหม่หากมีสถานีรถไฟฟ้าตัดผ่าน
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-bookmark text-[#A3E635] mt-1 shrink-0"></i>
                    <span>
                      <strong>Explainable AI & Investment Watchlist:</strong> วิเคราะห์น้ำหนักปัจจัยบวก-ลบต่อราคา และบันทึกแปลงเป้าหมายเก็บไว้ในบัญชีผู้ใช้บน Cloud Database
                    </span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onEnterMap('investor')}
                className="mt-6 w-full py-3.5 px-4 sm:px-5 rounded-xl bg-[#A3E635] hover:bg-[#65A30D] text-[#10231D] hover:text-[#F4F7F2] font-extrabold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 shadow-lg overflow-hidden"
              >
                <span className="truncate">เข้าสู่โหมดนักลงทุนและธุรกิจ</span>
                <i className="fa-solid fa-arrow-right shrink-0"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. AI FEATURE WEIGHTS & HOW IT WORKS                                 */}
      {/* ==================================================================== */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-[#183D2B]/15 p-6 sm:p-8 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#16834A]">
                TRANSPARENT AI VALUATION FACTORS
              </span>
              <h3 className="text-2xl font-extrabold text-[#10231D]">
                ทรัพยากรและปัจจัยทำเลที่โมเดล LightGBM ใช้คำนวณราคา
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                เมื่อผู้ใช้คลิกบนแผนที่ ระบบ Spatial Engine หลังบ้านจะแปลงพิกัดเป็นระบบ UTM Zone 47N
                และสกัดตัวแปรเชิงพื้นที่ทั้ง 12 ปัจจัยโดยอัตโนมัติในเสี้ยววินาที เพื่อส่งให้โมเดล LightGBM ประเมินมูลค่าอย่างเที่ยงธรรม
              </p>
              <div className="p-4 rounded-xl bg-[#F4F7F2] border border-[#16834A]/30 space-y-1.5 text-xs">
                <div className="font-bold text-[#10231D]">
                  <i className="fa-solid fa-weight-hanging text-[#16834A] mr-1.5"></i>
                  ดัชนีเกรดทำเล (Weighted Quality Score - WQS)
                </div>
                <div className="text-gray-700 font-mono text-[11px]">
                  WQS = 0.40 × คะแนนรถไฟฟ้า + 0.30 × คะแนนถนนหลัก + 0.30 × คะแนนผังเมือง FAR
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              {Object.entries(ai.feature_importance_pct || {})
                .slice(0, 7)
                .map(([key, pct]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#10231D]">{featureThaiNames[key] || key}</span>
                      <span className="text-[#16834A]">{pct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#F4F7F2] rounded-full overflow-hidden border border-[#183D2B]/10">
                      <div
                        className="h-full bg-gradient-to-r from-[#183D2B] via-[#16834A] to-[#65A30D] rounded-full"
                        style={{ width: `${Math.min(100, pct * 4)}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
