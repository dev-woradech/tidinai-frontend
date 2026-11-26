import React, { useMemo, useState } from 'react';

function hexPoints(cx, cy, radius) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function valueToDeckColor(val, minVal, maxVal) {
  const t = Math.max(0, Math.min(1, (val - minVal) / Math.max(1e-6, maxVal - minVal)));
  if (t < 0.25) return '#10b981';
  if (t < 0.5) return '#A3E635';
  if (t < 0.75) return '#f59e0b';
  return '#ef4444';
}

export default function DashboardPage({ overview, onEnterMap }) {
  const [dashTab, setDashTab] = useState('all_grid');
  const [plotMode, setPlotMode] = useState('hexagon');
  const [colorMetric, setColorMetric] = useState('evaprice');
  const [filterDistrict, setFilterDistrict] = useState('ทั้งหมด');
  const [filterFarGroup, setFilterFarGroup] = useState('all');
  const [filterBtsDist, setFilterBtsDist] = useState('all');
  const [scatterXAxis, setScatterXAxis] = useState('dist_bts_m');
  const [ladderScale, setLadderScale] = useState('log');
  const [hoveredCell, setHoveredCell] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hoveredBubble, setHoveredBubble] = useState(null);

  const stats = overview?.dashboard_stats || null;
  const rawSamples = useMemo(() => overview?.dashboard_samples || [], [overview]);
  const isDataReady = Boolean(stats && rawSamples.length > 0);

  const percentileLadder = stats?.percentile_ladder || [];
  const rawSkewBins = stats?.raw_skew_histogram || [];
  const logNormalBins = stats?.log_normal_histogram || [];
  const macroBubbleDistricts = stats?.macro_bubble_districts || [];
  const rawSkewness = stats?.raw_skewness ?? 5.29;
  const logSkewness = stats?.log_skewness ?? 0.05;
  const corrBts = stats?.correlations?.bts ?? -0.82;
  const corrRoad = stats?.correlations?.road ?? -0.51;
  const corrFar = stats?.correlations?.far ?? 0.69;
  const disparityRatio = stats?.disparity_ratio_br_nj ?? 36.4;
  const totalMasterParcels = stats?.total_master_parcels ?? 282161;
  const totalBkkDistricts = stats?.total_bkk_districts ?? 50;

  const filteredSamples = useMemo(() => {
    return rawSamples.filter((item) => {
      if (filterDistrict !== 'ทั้งหมด' && item.district !== filterDistrict) return false;
      if (filterFarGroup === 'high_far' && item.zoning_far < 6.0) return false;
      if (filterFarGroup === 'med_far' && (item.zoning_far < 3.0 || item.zoning_far >= 6.0)) return false;
      if (filterFarGroup === 'low_far' && item.zoning_far >= 3.0) return false;
      if (filterBtsDist === 'tod_500' && item.dist_bts_m > 500) return false;
      if (filterBtsDist === 'near_1500' && item.dist_bts_m > 1500) return false;
      if (filterBtsDist === 'far_1500' && item.dist_bts_m <= 1500) return false;
      return true;
    });
  }, [rawSamples, filterDistrict, filterFarGroup, filterBtsDist]);

  const bigNumbers = useMemo(() => {
    const activeSet = filteredSamples.length > 0 ? filteredSamples : rawSamples;
    if (activeSet.length === 0) {
      return {
        parcelCount: 0,
        shareOfMasterPct: '0.0',
        avgPrice: 0,
        medianPrice: 0,
        maxP: 0,
        minP: 0,
        disparity: '0.0',
        avgWqs: '0.0',
        avgBts: 0,
      };
    }

    const prices = activeSet.map((d) => d.evaprice).sort((a, b) => a - b);
    const avgPrice = Math.round(prices.reduce((s, v) => s + v, 0) / prices.length);
    const medianPrice = prices[Math.floor(prices.length / 2)] || 0;
    const minP = prices[0] || 1;
    const maxP = prices[prices.length - 1] || 1;
    const avgWqs = (activeSet.reduce((s, d) => s + d.wqs_score, 0) / activeSet.length).toFixed(1);
    const avgBts = Math.round(activeSet.reduce((s, d) => s + d.dist_bts_m, 0) / activeSet.length);

    const ratio = filteredSamples.length / Math.max(1, rawSamples.length);
    const distItem = percentileLadder.find((d) => d.district === filterDistrict);
    const baseTotal = distItem ? distItem.parcels : totalMasterParcels;
    const estimatedParcels =
      filterFarGroup === 'all' && filterBtsDist === 'all'
        ? baseTotal
        : Math.max(filteredSamples.length, Math.round(totalMasterParcels * ratio));

    return {
      parcelCount: estimatedParcels,
      shareOfMasterPct: ((estimatedParcels / Math.max(1, totalMasterParcels)) * 100).toFixed(1),
      avgPrice,
      medianPrice,
      maxP,
      minP,
      disparity: (maxP / Math.max(1, minP)).toFixed(1),
      avgWqs,
      avgBts,
    };
  }, [filteredSamples, rawSamples, filterDistrict, filterFarGroup, filterBtsDist, percentileLadder, totalMasterParcels]);

  const spatialPlotData = useMemo(() => {
    const pts = filteredSamples.length > 0 ? filteredSamples : rawSamples;
    const W = 860;
    const H = 430;
    if (pts.length === 0) {
      return { W, H, projectedPoints: [], bins: [], cellSize: 32, minM: 0, maxM: 1 };
    }

    const lats = pts.map((p) => p.lat);
    const lons = pts.map((p) => p.lon);
    const minLat = Math.min(...lats) - 0.004;
    const maxLat = Math.max(...lats) + 0.004;
    const minLon = Math.min(...lons) - 0.006;
    const maxLon = Math.max(...lons) + 0.006;

    const padX = 52;
    const padY = 36;

    const project = (lat, lon) => {
      const x = padX + ((lon - minLon) / Math.max(0.001, maxLon - minLon)) * (W - padX * 2);
      const y = H - padY - ((lat - minLat) / Math.max(0.001, maxLat - minLat)) * (H - padY * 2);
      return [x, y];
    };

    const metricVals = pts.map((p) => p[colorMetric] || 0);
    const minM = Math.min(...metricVals);
    const maxM = Math.max(...metricVals);

    const projectedPoints = pts.map((p, idx) => {
      const [x, y] = project(p.lat, p.lon);
      return {
        ...p,
        x,
        y,
        color: valueToDeckColor(p[colorMetric], minM, maxM),
        key: `pt_${idx}`,
      };
    });

    const cellSize = plotMode === 'hexagon' ? 32 : 36;
    const binsMap = {};
    projectedPoints.forEach((pt) => {
      const gx = Math.floor(pt.x / cellSize);
      const gy = Math.floor(pt.y / cellSize);
      const bKey = `${gx}_${gy}`;
      if (!binsMap[bKey]) {
        binsMap[bKey] = {
          gx,
          gy,
          cx: gx * cellSize + cellSize / 2 + (plotMode === 'hexagon' && gy % 2 === 1 ? cellSize * 0.45 : 0),
          cy: gy * cellSize + cellSize / 2,
          items: [],
        };
      }
      binsMap[bKey].items.push(pt);
    });

    const bins = Object.values(binsMap).map((b) => {
      const count = b.items.length;
      const avgVal = b.items.reduce((s, it) => s + (it[colorMetric] || 0), 0) / count;
      const avgPrice = Math.round(b.items.reduce((s, it) => s + it.evaprice, 0) / count);
      const avgWqs = (b.items.reduce((s, it) => s + it.wqs_score, 0) / count).toFixed(1);
      const avgFar = (b.items.reduce((s, it) => s + it.zoning_far, 0) / count).toFixed(1);
      const district = b.items[0].district;
      return {
        ...b,
        count,
        avgVal,
        avgPrice,
        avgWqs,
        avgFar,
        district,
        color: valueToDeckColor(avgVal, minM, maxM),
      };
    });

    return { W, H, projectedPoints, bins, cellSize, minM, maxM };
  }, [filteredSamples, rawSamples, plotMode, colorMetric]);

  const maxRawBinPct = Math.max(10, ...rawSkewBins.map((b) => b.pct));
  const maxLogBinPct = Math.max(10, ...logNormalBins.map((b) => b.pct));
  const maxBubbleParcels = Math.max(130000, ...macroBubbleDistricts.map((d) => d.parcels));
  const maxBubblePrice = Math.max(360000, ...macroBubbleDistricts.map((d) => d.meanPrice));

  if (!isDataReady) {
    return (
      <div className="min-h-screen bg-[#0c1a15] text-[#F4F7F2] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#10231D] border-2 border-[#16834A] rounded-3xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#183D2B] border border-[#A3E635]/50 flex items-center justify-center">
            <i className="fa-solid fa-spinner fa-spin text-2xl text-[#A3E635]"></i>
          </div>
          <h2 className="text-xl font-extrabold text-[#F4F7F2]">
            กำลังดึงข้อมูลสถิติจริงจากเซิร์ฟเวอร์...
          </h2>
          <p className="text-xs text-[#F4F7F2]/75 leading-relaxed">
            ระบบกำลังโหลดข้อมูลราคาประเมินที่ดินจริงครบ 50 เขต กทม. และ 282,161 แปลงตัวแทนจาก Backend API
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c1a15] text-[#F4F7F2] pb-12">
      {/* ================================================================== */}
      {/* 1. TOP COMMAND CENTER HEADER                                       */}
      {/* ================================================================== */}
      <section className="bg-[#10231D] border-b-2 border-[#16834A] shadow-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-[#183D2B] text-[#A3E635] border border-[#16834A] text-[11px] font-extrabold tracking-wider">
                DATA ANALYTICS · CSI 413 &amp; CSI 414
              </span>
              <span className="text-xs text-[#F4F7F2]/75">
                ข้อมูลราคาประเมินที่ดินจริง {totalBkkDistricts} เขต กทม.
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2] mt-1">
              แดชบอร์ดวิเคราะห์โครงสร้างราคาที่ดินและศักยภาพทำเล กทม. ({totalMasterParcels.toLocaleString()} แปลง)
            </h1>
          </div>

          {/* Dashboard Layout Mode Switcher (FontAwesome Icons Only) */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#183D2B] p-1.5 rounded-2xl border border-[#16834A]/50">
            {[
              { id: 'all_grid', icon: 'fa-grip', label: 'ดูทุกกราฟพร้อมกัน' },
              { id: 'plotmap', icon: 'fa-map-location-dot', label: 'แผนที่พิกัดแปลง' },
              { id: 'ladder_bar', icon: 'fa-chart-column', label: 'ขั้นบันไดราคา & Log' },
              { id: 'bubble', icon: 'fa-circle-nodes', label: `เทียบ ${totalBkkDistricts} เขต กทม.` },
              { id: 'scatter', icon: 'fa-train-subway', label: 'ระยะรถไฟฟ้ากับราคา' },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setDashTab(tb.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  dashTab === tb.id
                    ? 'bg-[#65A30D] text-[#F4F7F2] shadow-lg ring-1 ring-[#A3E635]'
                    : 'text-[#F4F7F2]/75 hover:text-[#A3E635] hover:bg-[#10231D]'
                }`}
              >
                <i className={`fa-solid ${tb.icon}`}></i>
                <span>{tb.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* ================================================================ */}
        {/* 2. COMPACT VISUAL INSIGHT CARDS (3 Core Findings + Metadata)     */}
        {/* ================================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-[#10231D] rounded-2xl p-4 border border-[#16834A]/60 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#A3E635] tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-bullseye"></i>
                <span>สรุป 3 ข้อค้นพบสำคัญจากข้อมูลจริง</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#183D2B] text-[#A3E635] font-bold">
                3 Key Insights
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-[#183D2B] p-2.5 rounded-xl border border-[#ef4444]/40">
                <div className="font-extrabold text-[#ef4444]">1. ความเหลื่อมล้ำ 4 ระดับเมือง</div>
                <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                  บางรักแพงกว่าหนองจอกเฉลี่ยถึง <strong className="text-[#A3E635]">{disparityRatio} เท่า</strong>
                </div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl border border-[#3b82f6]/40">
                <div className="font-extrabold text-sky-400">2. ยิ่งใกล้รถไฟฟ้า ยิ่งแพง</div>
                <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                  ระยะ BTS (<strong className="text-[#A3E635]">r = {corrBts}</strong>) และผังเมือง FAR (<strong className="text-[#A3E635]">r = +{corrFar}</strong>)
                </div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl border border-[#A3E635]/40">
                <div className="font-extrabold text-[#A3E635]">3. ลดความเบ้ของราคาด้วย Log</div>
                <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                  แปลง <code className="text-[#A3E635]">ln(ราคา)</code> ลดความเบ้จาก <strong>+{rawSkewness} → +{logSkewness}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#10231D] rounded-2xl p-4 border border-[#A3E635]/40 flex flex-col justify-between gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#A3E635] tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-database"></i>
                <span>แหล่งที่มาและหน่วยข้อมูล</span>
              </span>
              <button
                type="button"
                onClick={() => onEnterMap('citizen')}
                className="px-2.5 py-1 rounded-lg bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-[11px] font-bold flex items-center gap-1.5 transition-all"
              >
                <span>เปิดแผนที่รายแปลง</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="bg-[#183D2B] p-2.5 rounded-xl">
                <div className="text-[#A3E635] font-bold flex items-center gap-1">
                  <i className="fa-solid fa-landmark"></i>
                  <span>ที่มาข้อมูล</span>
                </div>
                <div className="text-[#F4F7F2]/85 mt-0.5">กรมธนารักษ์ · กทม. · OSM</div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl">
                <div className="text-[#A3E635] font-bold flex items-center gap-1">
                  <i className="fa-solid fa-calendar-days"></i>
                  <span>รอบข้อมูล</span>
                </div>
                <div className="text-[#F4F7F2]/85 mt-0.5">ฐานปี 2562 ปรับ CPI สู่ 2569</div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl">
                <div className="text-[#A3E635] font-bold flex items-center gap-1">
                  <i className="fa-solid fa-ruler"></i>
                  <span>หน่วยวัด</span>
                </div>
                <div className="text-[#F4F7F2]/85 mt-0.5">บาท/ตร.ว. · เมตร · FAR</div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* 3. NATIVE FILTERS BAR (Interactive Cross-Filtering)              */}
        {/* ================================================================ */}
        <div className="bg-[#10231D] rounded-2xl p-3.5 border-2 border-[#16834A] shadow-lg flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#A3E635]">
            <i className="fa-solid fa-sliders"></i>
            <span>ตัวกรองข้อมูลสด (เชื่อมทุกกราฟ):</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
            <div className="flex items-center gap-1.5 bg-[#183D2B] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
              <span className="text-[#F4F7F2]/70">เขตพื้นที่:</span>
              <select
                value={filterDistrict}
                onChange={(e) => setFilterDistrict(e.target.value)}
                className="bg-transparent text-[#A3E635] font-bold focus:outline-none"
              >
                <option value="ทั้งหมด" className="bg-[#10231D]">ทุกเขต (4 เขตตัวแทน)</option>
                <option value="บางรัก" className="bg-[#10231D]">เขตบางรัก (CBD)</option>
                <option value="จตุจักร" className="bg-[#10231D]">เขตจตุจักร (Transit Hub)</option>
                <option value="บางแค" className="bg-[#10231D]">เขตบางแค (Suburban)</option>
                <option value="หนองจอก" className="bg-[#10231D]">เขตหนองจอก (Rural)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#183D2B] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
              <span className="text-[#F4F7F2]/70">ผังเมือง FAR:</span>
              <select
                value={filterFarGroup}
                onChange={(e) => setFilterFarGroup(e.target.value)}
                className="bg-transparent text-[#A3E635] font-bold focus:outline-none"
              >
                <option value="all" className="bg-[#10231D]">ทุกโซนผังเมือง</option>
                <option value="high_far" className="bg-[#10231D]">อาคารสูง (FAR ≥ 6)</option>
                <option value="med_far" className="bg-[#10231D]">หนาแน่นกลาง (FAR 3–5.5)</option>
                <option value="low_far" className="bg-[#10231D]">แนวราบ/เกษตร (FAR &lt; 3)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#183D2B] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
              <span className="text-[#F4F7F2]/70">ระยะรถไฟฟ้า:</span>
              <select
                value={filterBtsDist}
                onChange={(e) => setFilterBtsDist(e.target.value)}
                className="bg-transparent text-[#A3E635] font-bold focus:outline-none"
              >
                <option value="all" className="bg-[#10231D]">ทุกระยะห่าง BTS/MRT</option>
                <option value="tod_500" className="bg-[#10231D]">เดินถึงได้ (≤ 500 ม.)</option>
                <option value="near_1500" className="bg-[#10231D]">ใกล้แนวรถไฟฟ้า (≤ 1.5 กม.)</option>
                <option value="far_1500" className="bg-[#10231D]">ไกลแนวรถไฟฟ้า (&gt; 1.5 กม.)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setFilterDistrict('ทั้งหมด');
                setFilterFarGroup('all');
                setFilterBtsDist('all');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#183D2B] hover:bg-[#65A30D] text-[#F4F7F2] text-xs font-bold border border-[#16834A]/40 transition-all"
            >
              <i className="fa-solid fa-rotate-left mr-1 text-[#A3E635]"></i>
              รีเซ็ต
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* 4. BIG NUMBERS KPI CARDS                                         */}
        {/* ================================================================ */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">จำนวนแปลงที่ดิน</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#A3E635]">
              {bigNumbers.parcelCount.toLocaleString()}
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#A3E635] rounded-full"
                style={{ width: `${Math.min(100, Number(bigNumbers.shareOfMasterPct))}%` }}
              />
            </div>
            <div className="text-[11px] text-[#F4F7F2]/65">
              คิดเป็น {bigNumbers.shareOfMasterPct}% ของ {totalMasterParcels.toLocaleString()} แปลง
            </div>
          </div>

          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">ราคาประเมินเฉลี่ย</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2]">
              ฿{bigNumbers.avgPrice.toLocaleString()}
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16834A] rounded-full"
                style={{ width: `${Math.min(100, (bigNumbers.avgPrice / 270000) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-[#A3E635]">บาท / ตารางวา</div>
          </div>

          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">ราคากลาง (มัธยฐาน P50)</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#A3E635]">
              ฿{bigNumbers.medianPrice.toLocaleString()}
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#f59e0b] rounded-full"
                style={{ width: `${Math.min(100, (bigNumbers.medianPrice / 230000) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-[#F4F7F2]/65">
              ช่วง: ฿{bigNumbers.minP.toLocaleString()} – ฿{bigNumbers.maxP.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">เกรดทำเลเฉลี่ย (WQS)</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2]">
              {bigNumbers.avgWqs} <span className="text-sm font-normal text-[#A3E635]">/ 100</span>
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-400 rounded-full"
                style={{ width: `${Math.min(100, Number(bigNumbers.avgWqs))}%` }}
              />
            </div>
            <div className="text-[11px] text-[#F4F7F2]/65">
              ห่างรถไฟฟ้าเฉลี่ย {bigNumbers.avgBts.toLocaleString()} ม.
            </div>
          </div>

          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2 col-span-2 md:col-span-1">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">ความต่างราคาสูงสุด-ต่ำสุด</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#ef4444]">
              {bigNumbers.disparity} <span className="text-sm font-normal text-[#A3E635]">เท่า</span>
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div className="h-full bg-[#ef4444] rounded-full" style={{ width: '88%' }} />
            </div>
            <div className="text-[11px] text-[#F4F7F2]/65">ในกลุ่มแปลงที่กรองอยู่</div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* 5. VISUAL CHARTS CANVAS (100% Real Backend Data)                 */}
        {/* ================================================================ */}

        {/* CHART 1: GEOSPATIAL PLOTMAP */}
        {(dashTab === 'all_grid' || dashTab === 'plotmap') && (
          <div className="bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#F4F7F2]">
                  ที่ดินราคาแพงกระจุกตัวอยู่โซนไหนของ 4 เขต?
                </h2>
                <p className="text-xs text-[#F4F7F2]/70 mt-0.5">
                  แผนที่กระจายตัวเชิงพิกัดจริง (Hexagon / Grid / Scatter Plotmap) ชี้เมาส์เพื่อดูค่าเฉลี่ยแต่ละกลุ่ม
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-xs font-bold">
                  {[
                    { id: 'hexagon', icon: 'fa-cubes', label: 'รังผึ้ง' },
                    { id: 'grid', icon: 'fa-border-all', label: 'ตารางกริด' },
                    { id: 'scatter_map', icon: 'fa-braille', label: 'จุดพิกัด' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPlotMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                        plotMode === m.id
                          ? 'bg-[#65A30D] text-[#F4F7F2]'
                          : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                      }`}
                    >
                      <i className={`fa-solid ${m.icon} text-[11px]`}></i>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>

                <select
                  value={colorMetric}
                  onChange={(e) => setColorMetric(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#183D2B] border border-[#16834A]/50 text-xs font-bold text-[#A3E635] focus:outline-none"
                >
                  <option value="evaprice">ไล่สีตาม: ราคาประเมิน (บาท/ตร.ว.)</option>
                  <option value="wqs_score">ไล่สีตาม: คะแนนคุณภาพทำเล (WQS)</option>
                  <option value="zoning_far">ไล่สีตาม: สัดส่วนอาคารผังเมือง (FAR)</option>
                </select>
              </div>
            </div>

            <div className="relative bg-[#07120e] rounded-2xl border border-[#16834A]/40 p-3 overflow-hidden">
              <svg
                viewBox={`0 0 ${spatialPlotData.W} ${spatialPlotData.H}`}
                className="w-full h-[340px] sm:h-[430px]"
              >
                {[0.2, 0.4, 0.6, 0.8].map((g) => (
                  <g key={g}>
                    <line
                      x1={spatialPlotData.W * g}
                      y1={0}
                      x2={spatialPlotData.W * g}
                      y2={spatialPlotData.H}
                      stroke="#183D2B"
                      strokeDasharray="4,4"
                    />
                    <line
                      x1={0}
                      y1={spatialPlotData.H * g}
                      x2={spatialPlotData.W}
                      y2={spatialPlotData.H * g}
                      stroke="#183D2B"
                      strokeDasharray="4,4"
                    />
                  </g>
                ))}

                {plotMode === 'hexagon' &&
                  spatialPlotData.bins.map((b, i) => (
                    <g
                      key={`hex_${i}`}
                      onMouseEnter={() => setHoveredCell(b)}
                      onMouseLeave={() => setHoveredCell(null)}
                      className="cursor-pointer transition-opacity hover:opacity-100"
                    >
                      <polygon
                        points={hexPoints(b.cx, b.cy, spatialPlotData.cellSize * 0.56)}
                        fill={b.color}
                        fillOpacity={0.82}
                        stroke="#10231D"
                        strokeWidth="1.5"
                      />
                      <text
                        x={b.cx}
                        y={b.cy + 3.5}
                        textAnchor="middle"
                        fill="#10231D"
                        fontSize="9.5"
                        fontWeight="800"
                      >
                        {b.count}
                      </text>
                    </g>
                  ))}

                {plotMode === 'grid' &&
                  spatialPlotData.bins.map((b, i) => (
                    <g
                      key={`grid_${i}`}
                      onMouseEnter={() => setHoveredCell(b)}
                      onMouseLeave={() => setHoveredCell(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={b.cx - spatialPlotData.cellSize * 0.46}
                        y={b.cy - spatialPlotData.cellSize * 0.46}
                        width={spatialPlotData.cellSize * 0.92}
                        height={spatialPlotData.cellSize * 0.92}
                        rx="5"
                        fill={b.color}
                        fillOpacity={0.85}
                        stroke="#10231D"
                        strokeWidth="1.5"
                      />
                      <text
                        x={b.cx}
                        y={b.cy + 3.5}
                        textAnchor="middle"
                        fill="#10231D"
                        fontSize="10"
                        fontWeight="800"
                      >
                        {b.count}
                      </text>
                    </g>
                  ))}

                {plotMode === 'scatter_map' &&
                  spatialPlotData.projectedPoints.map((pt) => (
                    <circle
                      key={pt.key}
                      cx={pt.x}
                      cy={pt.y}
                      r={6}
                      fill={pt.color}
                      fillOpacity={0.9}
                      stroke="#10231D"
                      strokeWidth="1.2"
                      className="cursor-pointer"
                      onMouseEnter={() =>
                        setHoveredCell({
                          district: pt.district,
                          count: 1,
                          avgPrice: pt.evaprice,
                          avgWqs: pt.wqs_score,
                          avgFar: pt.zoning_far,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                    />
                  ))}

                <text x={16} y={22} fill="#A3E635" fontSize="11" fontWeight="700">
                  ▲ ทิศเหนือ (Latitude N)
                </text>
                <text
                  x={spatialPlotData.W - 16}
                  y={spatialPlotData.H - 12}
                  textAnchor="end"
                  fill="#A3E635"
                  fontSize="11"
                  fontWeight="700"
                >
                  ทิศตะวันออก (Longitude E) ►
                </text>
              </svg>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#183D2B] text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[#F4F7F2]/70 font-semibold">ระดับเฉดสี:</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#10b981] inline-block" /> ต่ำ (ชานเมือง)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#A3E635] inline-block" /> ปานกลาง
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#f59e0b] inline-block" /> สูง
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#ef4444] inline-block" /> สูงสุด (ใจกลางเมือง)
                  </span>
                </div>

                <div className="text-[#A3E635] font-bold flex items-center gap-1.5">
                  {hoveredCell ? (
                    <>
                      <i className="fa-solid fa-location-dot"></i>
                      <span>
                        เขต{hoveredCell.district} ({hoveredCell.count} จุด) · เฉลี่ย ฿
                        {hoveredCell.avgPrice.toLocaleString()}/ตร.ว. · WQS {hoveredCell.avgWqs} · FAR{' '}
                        {hoveredCell.avgFar}
                      </span>
                    </>
                  ) : (
                    <span className="text-[#F4F7F2]/60 flex items-center gap-1.5">
                      <i className="fa-solid fa-hand-pointer"></i>
                      <span>ชี้เมาส์บนบล็อกแผนที่เพื่อดูค่าสถิติรายพิกัด</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHART 2 & 3: GROUPED BAR CHART & HISTOGRAM */}
        {(dashTab === 'all_grid' || dashTab === 'ladder_bar') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* CHART 2: Grouped Bar Chart */}
            <div className="lg:col-span-7 bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                    แต่ละเขตมีราคาถูก–แพงต่างกันแค่ไหน?
                  </h3>
                  <p className="text-xs text-[#F4F7F2]/70 mt-0.5">
                    เทียบขั้นบันไดราคาจริง [P25, มัธยฐาน P50, P75, สูงสุด Max] จาก {totalMasterParcels.toLocaleString()} แปลง
                  </p>
                </div>

                <div className="flex bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-[11px] font-bold self-start">
                  <button
                    type="button"
                    onClick={() => setLadderScale('log')}
                    className={`px-2.5 py-1 rounded-lg ${
                      ladderScale === 'log' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                    }`}
                  >
                    สเกล Log (เทียบชัด)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLadderScale('linear')}
                    className={`px-2.5 py-1 rounded-lg ${
                      ladderScale === 'linear' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                    }`}
                  >
                    สเกลบาทจริง
                  </button>
                </div>
              </div>

              <div className="bg-[#07120e] rounded-2xl border border-[#16834A]/40 p-3">
                <svg viewBox="0 0 680 310" className="w-full h-[270px] sm:h-[310px]">
                  {[45, 105, 165, 225].map((yPos) => (
                    <line
                      key={yPos}
                      x1={62}
                      y1={yPos}
                      x2={655}
                      y2={yPos}
                      stroke="#183D2B"
                      strokeDasharray="4,4"
                    />
                  ))}
                  <line x1={62} y1={25} x2={62} y2={265} stroke="#16834A" strokeWidth="1.5" />
                  <line x1={62} y1={265} x2={660} y2={265} stroke="#16834A" strokeWidth="1.5" />

                  {(ladderScale === 'log'
                    ? [
                        { y: 258, label: '฿2.5k' },
                        { y: 202, label: '฿15k' },
                        { y: 145, label: '฿65k' },
                        { y: 90, label: '฿250k' },
                        { y: 38, label: '฿1,000k' },
                      ]
                    : [
                        { y: 258, label: '฿0' },
                        { y: 202, label: '฿250k' },
                        { y: 145, label: '฿500k' },
                        { y: 90, label: '฿750k' },
                        { y: 38, label: '฿1,000k' },
                      ]
                  ).map((yl) => (
                    <text
                      key={yl.label}
                      x={56}
                      y={yl.y}
                      textAnchor="end"
                      fill="#F4F7F2"
                      fontSize="10"
                    >
                      {yl.label}
                    </text>
                  ))}

                  {percentileLadder.map((d, dIdx) => {
                    const groupX = 88 + dIdx * 145;
                    const barMetrics = [
                      { key: 'P25 (เริ่มย่าน)', val: d.p25, color: '#38bdf8' },
                      { key: 'P50 (มัธยฐาน)', val: d.p50, color: '#A3E635' },
                      { key: 'P75 (ทำเลเด่น)', val: d.p75, color: '#f59e0b' },
                      { key: 'Max (สูงสุด)', val: d.max, color: '#ef4444' },
                    ];

                    const calcHeight = (v) => {
                      if (ladderScale === 'log') {
                        const lMin = Math.log(1800);
                        const lMax = Math.log(1100000);
                        return Math.max(8, ((Math.log(Math.max(1800, v)) - lMin) / (lMax - lMin)) * 225);
                      }
                      return Math.max(6, (v / 1000000) * 225);
                    };

                    return (
                      <g key={d.district}>
                        {barMetrics.map((bm, bIdx) => {
                          const h = calcHeight(bm.val);
                          const bx = groupX + bIdx * 26;
                          const by = 265 - h;
                          const labelVal =
                            bm.val >= 1000000
                              ? '1M'
                              : bm.val >= 1000
                              ? `${Math.round(bm.val / 1000)}k`
                              : bm.val;
                          return (
                            <g
                              key={bm.key}
                              className="cursor-pointer"
                              onMouseEnter={() =>
                                setHoveredBar({
                                  district: d.district,
                                  metric: bm.key,
                                  val: bm.val,
                                })
                              }
                              onMouseLeave={() => setHoveredBar(null)}
                            >
                              <rect
                                x={bx}
                                y={by}
                                width={22}
                                height={h}
                                rx="4"
                                fill={bm.color}
                                fillOpacity={0.9}
                              />
                              <text
                                x={bx + 11}
                                y={by - 4}
                                textAnchor="middle"
                                fill={bm.color}
                                fontSize="8.5"
                                fontWeight="800"
                              >
                                {labelVal}
                              </text>
                            </g>
                          );
                        })}

                        <text
                          x={groupX + 50}
                          y={284}
                          textAnchor="middle"
                          fill="#F4F7F2"
                          fontSize="11"
                          fontWeight="800"
                        >
                          เขต{d.district}
                        </text>
                        <text
                          x={groupX + 50}
                          y={298}
                          textAnchor="middle"
                          fill={d.color}
                          fontSize="9.5"
                          fontWeight="700"
                        >
                          ({d.tier})
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="pt-2 border-t border-[#183D2B] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#38bdf8] inline-block" /> P25
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#A3E635] inline-block" /> P50 (มัธยฐาน)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#f59e0b] inline-block" /> P75
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#ef4444] inline-block" /> Max (สูงสุด)
                    </span>
                  </div>
                  <div className="text-[#A3E635] font-bold flex items-center gap-1.5">
                    {hoveredBar ? (
                      <>
                        <i className="fa-solid fa-chart-simple"></i>
                        <span>
                          เขต{hoveredBar.district} · {hoveredBar.metric}: ฿
                          {hoveredBar.val.toLocaleString()} บาท/ตร.ว.
                        </span>
                      </>
                    ) : (
                      <span className="text-[#F4F7F2]/60 flex items-center gap-1.5">
                        <i className="fa-solid fa-hand-pointer"></i>
                        <span>ชี้เมาส์ที่แท่งกราฟเพื่อดูราคาจริง</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* CHART 3: Histogram Before vs After Log */}
            <div className="lg:col-span-5 bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                  ทำไม AI ต้องปรับสเกลราคาก่อนเรียนรู้?
                </h3>
                <p className="text-xs text-[#F4F7F2]/70 mt-0.5">
                  เทียบการกระจายตัวของราคาดิบ (เบ้ขวาจัด) กับหลังแปลง ln(ราคา) ให้สมมาตร
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#07120e] rounded-2xl p-3 border border-red-500/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-red-400">1. ราคาดิบ (บาท)</span>
                    <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 text-[10px] font-bold">
                      Skew +{rawSkewness}
                    </span>
                  </div>
                  <svg viewBox="0 0 220 135" className="w-full h-[125px]">
                    <line x1={15} y1={112} x2={210} y2={112} stroke="#183D2B" strokeWidth="1.5" />
                    {rawSkewBins.map((b, i) => {
                      const h = (b.pct / maxRawBinPct) * 92;
                      const x = 18 + i * 21;
                      return (
                        <g key={b.label}>
                          <rect
                            x={x}
                            y={112 - h}
                            width={16}
                            height={Math.max(2, h)}
                            rx="3"
                            fill="#ef4444"
                            fillOpacity={0.85}
                          />
                          <text
                            x={x + 8}
                            y={125}
                            textAnchor="middle"
                            fill="#F4F7F2"
                            fontSize="7.5"
                          >
                            {b.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="text-[10.5px] text-[#F4F7F2]/75 text-center">
                    เบ้ขวาจัด (แปลงส่วนใหญ่อยู่ฝั่งซ้าย)
                  </div>
                </div>

                <div className="bg-[#07120e] rounded-2xl p-3 border border-[#A3E635]/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#A3E635]">2. หลังแปลง ln(ราคา)</span>
                    <span className="px-2 py-0.5 rounded bg-[#183D2B] text-[#A3E635] text-[10px] font-bold">
                      Skew +{logSkewness}
                    </span>
                  </div>
                  <svg viewBox="0 0 220 135" className="w-full h-[125px]">
                    <line x1={15} y1={112} x2={210} y2={112} stroke="#183D2B" strokeWidth="1.5" />
                    {logNormalBins.map((b, i) => {
                      const h = (b.pct / maxLogBinPct) * 92;
                      const x = 18 + i * 21;
                      return (
                        <g key={b.label}>
                          <rect
                            x={x}
                            y={112 - h}
                            width={16}
                            height={Math.max(2, h)}
                            rx="3"
                            fill="#A3E635"
                            fillOpacity={0.88}
                          />
                          <text
                            x={x + 8}
                            y={125}
                            textAnchor="middle"
                            fill="#F4F7F2"
                            fontSize="7.5"
                          >
                            {b.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="text-[10.5px] text-[#A3E635] text-center font-semibold">
                    โค้งสมมาตร ช่วยให้ AI แม่นยำขึ้น
                  </div>
                </div>
              </div>

              <div className="bg-[#183D2B] rounded-2xl p-3.5 border border-[#16834A]/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#A3E635] flex items-center gap-1.5">
                    <i className="fa-solid fa-chart-pie"></i>
                    <span>สัดส่วนจำนวนแปลง 4 เขต ({totalMasterParcels.toLocaleString()} แปลง)</span>
                  </span>
                </div>
                <div className="w-full h-4 rounded-full overflow-hidden flex bg-[#10231D]">
                  {percentileLadder.map((d) => (
                    <div
                      key={d.district}
                      style={{ width: `${d.sharePct}%`, backgroundColor: d.color }}
                      title={`เขต${d.district} ${d.sharePct}%`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-1 text-[10px] font-bold text-center">
                  {percentileLadder.map((d) => (
                    <span key={d.district} style={{ color: d.color }}>
                      {d.district} {d.sharePct}%
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHART 4 & 5: BUBBLE CHART (ALL 50 REAL BKK DISTRICTS) & SCATTERPLOT */}
        {(dashTab === 'all_grid' || dashTab === 'bubble' || dashTab === 'scatter') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* CHART 4: Real 50-District Bubble Chart */}
            {(dashTab === 'all_grid' || dashTab === 'bubble') && (
              <div
                className={`${
                  dashTab === 'bubble' ? 'lg:col-span-12' : 'lg:col-span-6'
                } bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-3`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      เทียบครบ {totalBkkDistricts} เขต กทม. — เขตไหนแปลงเยอะ เขตไหนราคาพุ่ง?
                    </h3>
                    <p className="text-xs text-[#F4F7F2]/70 mt-0.5">
                      แกน X = จำนวนแปลงที่ดินจริง · แกน Y = ราคาเฉลี่ยต่อตารางวา (ชี้เมาส์ที่วงกลมเพื่อดูรายเขต)
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#A3E635] flex items-center gap-1">
                    <i className="fa-solid fa-star"></i>
                    <span>4 เขตตัวแทนหลัก</span>
                  </span>
                </div>

                <div className="bg-[#07120e] rounded-2xl border border-[#16834A]/40 p-3 space-y-2">
                  <svg viewBox="0 0 720 330" className="w-full h-[280px] sm:h-[320px]">
                    {[55, 120, 185, 250].map((yPos) => (
                      <line
                        key={yPos}
                        x1={60}
                        y1={yPos}
                        x2={695}
                        y2={yPos}
                        stroke="#183D2B"
                        strokeDasharray="4,4"
                      />
                    ))}
                    <line x1={60} y1={25} x2={60} y2={285} stroke="#16834A" strokeWidth="1.5" />
                    <line x1={60} y1={285} x2={700} y2={285} stroke="#16834A" strokeWidth="1.5" />

                    {[
                      { y: 275, label: '฿5k' },
                      { y: 215, label: '฿25k' },
                      { y: 150, label: '฿75k' },
                      { y: 85, label: '฿200k' },
                      { y: 35, label: '฿400k+' },
                    ].map((yl) => (
                      <text key={yl.label} x={54} y={yl.y} textAnchor="end" fill="#F4F7F2" fontSize="10">
                        {yl.label}
                      </text>
                    ))}

                    {[
                      { x: 90, label: '10k แปลง' },
                      { x: 240, label: '40k แปลง' },
                      { x: 400, label: '75k แปลง' },
                      { x: 550, label: '105k แปลง' },
                      { x: 670, label: '130k+ แปลง' },
                    ].map((xl) => (
                      <text key={xl.label} x={xl.x} y={305} textAnchor="middle" fill="#F4F7F2" fontSize="10">
                        {xl.label}
                      </text>
                    ))}

                    {macroBubbleDistricts.map((d) => {
                      const x = 70 + (Math.min(maxBubbleParcels, d.parcels) / maxBubbleParcels) * 605;
                      const logMin = Math.log(4000);
                      const logMax = Math.log(maxBubblePrice * 1.15);
                      const logVal = Math.log(Math.max(4000, d.meanPrice));
                      const y = 275 - ((logVal - logMin) / (logMax - logMin)) * 235;
                      const r = 6 + Math.sqrt(Math.min(1000000, d.maxPrice) / 1000000) * 14;
                      const isRep4 = ['บางรัก', 'จตุจักร', 'บางแค', 'หนองจอก'].includes(d.district);

                      return (
                        <g
                          key={d.district}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredBubble(d)}
                          onMouseLeave={() => setHoveredBubble(null)}
                        >
                          <circle
                            cx={x}
                            cy={Math.max(30, Math.min(276, y))}
                            r={r}
                            fill={d.color}
                            fillOpacity={isRep4 ? 0.9 : 0.48}
                            stroke={isRep4 ? '#A3E635' : '#F4F7F2'}
                            strokeWidth={isRep4 ? '2.5' : '1'}
                          />
                          {(isRep4 || hoveredBubble?.district === d.district) && (
                            <text
                              x={x}
                              y={Math.max(22, y - r - 4)}
                              textAnchor="middle"
                              fill="#A3E635"
                              fontSize="10.5"
                              fontWeight="800"
                            >
                              {d.district}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  <div className="pt-2 border-t border-[#183D2B] flex items-center justify-between text-xs">
                    {hoveredBubble ? (
                      <span className="text-[#A3E635] font-bold flex items-center gap-1.5">
                        <i className="fa-solid fa-city"></i>
                        <span>
                          เขต{hoveredBubble.district} · {hoveredBubble.parcels.toLocaleString()} แปลง · เฉลี่ย ฿
                          {hoveredBubble.meanPrice.toLocaleString()}/ตร.ว. (มัธยฐาน ฿
                          {hoveredBubble.medianPrice.toLocaleString()})
                        </span>
                      </span>
                    ) : (
                      <span className="text-[#F4F7F2]/60 flex items-center gap-1.5">
                        <i className="fa-solid fa-hand-pointer"></i>
                        <span>ชี้เมาส์ที่วงกลมแต่ละเขตเพื่อดูจำนวนแปลงและราคาเฉลี่ยจริง</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* CHART 5: Distance-Decay Scatterplot */}
            {(dashTab === 'all_grid' || dashTab === 'scatter') && (
              <div
                className={`${
                  dashTab === 'scatter' ? 'lg:col-span-12' : 'lg:col-span-6'
                } bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-3`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      อยู่ใกล้รถไฟฟ้าหรือถนนหลัก ทำให้ที่ดินแพงขึ้นแค่ไหน?
                    </h3>
                    <p className="text-xs text-[#F4F7F2]/70 mt-0.5">
                      ความสัมพันธ์ระหว่างระยะทางจริงกับราคาที่ดิน (ยิ่งใกล้ ราคายิ่งสูง)
                    </p>
                  </div>

                  <div className="flex bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setScatterXAxis('dist_bts_m')}
                      className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                        scatterXAxis === 'dist_bts_m' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                      }`}
                    >
                      <i className="fa-solid fa-train-subway"></i>
                      <span>ระยะ BTS (r = {corrBts})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setScatterXAxis('dist_road_m')}
                      className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                        scatterXAxis === 'dist_road_m' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                      }`}
                    >
                      <i className="fa-solid fa-road"></i>
                      <span>ระยะถนน (r = {corrRoad})</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#07120e] rounded-2xl border border-[#16834A]/40 p-3">
                  <svg viewBox="0 0 720 330" className="w-full h-[280px] sm:h-[320px]">
                    <line x1={60} y1={25} x2={60} y2={285} stroke="#16834A" strokeWidth="1.5" />
                    <line x1={60} y1={285} x2={695} y2={285} stroke="#16834A" strokeWidth="1.5" />

                    <line
                      x1={75}
                      y1={50}
                      x2={680}
                      y2={265}
                      stroke="#A3E635"
                      strokeWidth="2.5"
                      strokeDasharray="8,6"
                    />
                    <text x={505} y={200} fill="#A3E635" fontSize="11" fontWeight="700">
                      แนวโน้มลดทอน ({scatterXAxis === 'dist_bts_m' ? `r = ${corrBts}` : `r = ${corrRoad}`})
                    </text>

                    {(filteredSamples.length > 0 ? filteredSamples : rawSamples).map((pt, i) => {
                      const maxDist = scatterXAxis === 'dist_bts_m' ? 14500 : 800;
                      const xVal = Math.min(maxDist, pt[scatterXAxis] || 500);
                      const x = 70 + (xVal / maxDist) * 610;
                      const y = 275 - ((pt.log_evaprice - 7.5) / 6.2) * 235;
                      const distColors = {
                        บางรัก: '#ef4444',
                        จตุจักร: '#3b82f6',
                        บางแค: '#f59e0b',
                        หนองจอก: '#10b981',
                      };
                      return (
                        <circle
                          key={`sc_${i}`}
                          cx={x}
                          cy={Math.max(28, Math.min(275, y))}
                          r={4.5}
                          fill={distColors[pt.district] || '#A3E635'}
                          fillOpacity={0.85}
                          stroke="#10231D"
                          strokeWidth="1"
                        />
                      );
                    })}

                    <text x={20} y={20} fill="#A3E635" fontSize="10" fontWeight="700">
                      แกน Y: ln(ราคาประเมิน บาท/ตร.ว.)
                    </text>
                    <text x={380} y={312} textAnchor="middle" fill="#A3E635" fontSize="10" fontWeight="700">
                      แกน X:{' '}
                      {scatterXAxis === 'dist_bts_m'
                        ? 'ระยะห่างสถานีรถไฟฟ้า BTS/MRT (0 – 14,500 เมตร)'
                        : 'ระยะห่างถนนสายหลัก (0 – 800 เมตร)'}
                    </text>
                  </svg>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
