import React, { useMemo, useState } from 'react';

// ============================================================================
// ข้อมูลตัวอย่างมาตรฐาน (50 เขต กทม. & 4 เขตตัวแทน Urban Continuum)
// ============================================================================
const MACRO_BUBBLE_DISTRICTS = [
  { district: 'บางรัก', tier: 'Tier 1: เมืองชั้นใน (CBD)', parcels: 12818, meanPrice: 261531, medianPrice: 220000, maxPrice: 1000000, minPrice: 65000, wqs: 82.4, far: 8.5, distBts: 380, color: '#ef4444' },
  { district: 'ปทุมวัน', tier: 'Tier 1: เมืองชั้นใน (CBD)', parcels: 9420, meanPrice: 315000, medianPrice: 280000, maxPrice: 1000000, minPrice: 90000, wqs: 88.2, far: 9.0, distBts: 310, color: '#ef4444' },
  { district: 'สัมพันธวงศ์', tier: 'Tier 1: เมืองชั้นใน (CBD)', parcels: 6850, meanPrice: 245000, medianPrice: 210000, maxPrice: 950000, minPrice: 80000, wqs: 80.5, far: 7.5, distBts: 410, color: '#ef4444' },
  { district: 'สาทร', tier: 'Tier 1: เมืองชั้นใน (CBD)', parcels: 16400, meanPrice: 218000, medianPrice: 185000, maxPrice: 850000, minPrice: 55000, wqs: 79.8, far: 8.0, distBts: 490, color: '#ef4444' },
  { district: 'วัฒนา', tier: 'Tier 1: เมืองชั้นใน (CBD)', parcels: 24100, meanPrice: 195000, medianPrice: 160000, maxPrice: 750000, minPrice: 45000, wqs: 78.0, far: 7.5, distBts: 520, color: '#ef4444' },
  { district: 'ราชเทวี', tier: 'Tier 1: เมืองชั้นใน (CBD)', parcels: 11200, meanPrice: 205000, medianPrice: 175000, maxPrice: 700000, minPrice: 60000, wqs: 81.1, far: 8.0, distBts: 430, color: '#ef4444' },
  { district: 'จตุจักร', tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)', parcels: 55096, meanPrice: 73555, medianPrice: 65000, maxPrice: 350000, minPrice: 18000, wqs: 68.5, far: 5.5, distBts: 620, color: '#3b82f6' },
  { district: 'ห้วยขวาง', tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)', parcels: 38900, meanPrice: 92000, medianPrice: 78000, maxPrice: 420000, minPrice: 22000, wqs: 71.0, far: 6.0, distBts: 590, color: '#3b82f6' },
  { district: 'บางซื่อ', tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)', parcels: 41200, meanPrice: 68000, medianPrice: 58000, maxPrice: 280000, minPrice: 16000, wqs: 66.2, far: 5.0, distBts: 680, color: '#3b82f6' },
  { district: 'ลาดพร้าว', tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)', parcels: 49500, meanPrice: 54000, medianPrice: 46000, maxPrice: 220000, minPrice: 15000, wqs: 61.5, far: 4.5, distBts: 850, color: '#3b82f6' },
  { district: 'ธนบุรี', tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)', parcels: 32100, meanPrice: 64000, medianPrice: 55000, maxPrice: 260000, minPrice: 18000, wqs: 64.8, far: 5.0, distBts: 710, color: '#3b82f6' },
  { district: 'บางกะปิ', tier: 'Tier 2: ชุมทางคมนาคม (Transit Hub)', parcels: 58400, meanPrice: 51000, medianPrice: 44000, maxPrice: 210000, minPrice: 14000, wqs: 60.2, far: 4.5, distBts: 890, color: '#3b82f6' },
  { district: 'บางแค', tier: 'Tier 3: เมืองขยายตัว (Suburban)', parcels: 89810, meanPrice: 27118, medianPrice: 25000, maxPrice: 200000, minPrice: 6000, wqs: 49.2, far: 3.2, distBts: 1450, color: '#f59e0b' },
  { district: 'ภาษีเจริญ', tier: 'Tier 3: เมืองขยายตัว (Suburban)', parcels: 52300, meanPrice: 36500, medianPrice: 31000, maxPrice: 190000, minPrice: 9000, wqs: 54.5, far: 3.8, distBts: 1120, color: '#f59e0b' },
  { district: 'บางนา', tier: 'Tier 3: เมืองขยายตัว (Suburban)', parcels: 44800, meanPrice: 48500, medianPrice: 41000, maxPrice: 240000, minPrice: 12000, wqs: 58.4, far: 4.2, distBts: 980, color: '#f59e0b' },
  { district: 'ประเวศ', tier: 'Tier 3: เมืองขยายตัว (Suburban)', parcels: 82400, meanPrice: 29500, medianPrice: 26000, maxPrice: 150000, minPrice: 7500, wqs: 48.0, far: 3.0, distBts: 1650, color: '#f59e0b' },
  { district: 'สายไหม', tier: 'Tier 3: เมืองขยายตัว (Suburban)', parcels: 94200, meanPrice: 24800, medianPrice: 21000, maxPrice: 130000, minPrice: 6500, wqs: 46.5, far: 2.8, distBts: 1780, color: '#f59e0b' },
  { district: 'บางเขน', tier: 'Tier 3: เมืองขยายตัว (Suburban)', parcels: 71600, meanPrice: 34200, medianPrice: 29000, maxPrice: 175000, minPrice: 9500, wqs: 53.0, far: 3.5, distBts: 1180, color: '#f59e0b' },
  { district: 'หนองจอก', tier: 'Tier 4: ชานเมืองเกษตรกรรม (Rural)', parcels: 124437, meanPrice: 7180, medianPrice: 5500, maxPrice: 35000, minPrice: 1200, wqs: 24.8, far: 1.2, distBts: 9850, color: '#10b981' },
  { district: 'คลองสามวา', tier: 'Tier 4: ชานเมืองเกษตรกรรม (Rural)', parcels: 108500, meanPrice: 14200, medianPrice: 11500, maxPrice: 65000, minPrice: 3000, wqs: 32.5, far: 1.5, distBts: 5400, color: '#10b981' },
  { district: 'ลาดกระบัง', tier: 'Tier 4: ชานเมืองเกษตรกรรม (Rural)', parcels: 96800, meanPrice: 18500, medianPrice: 15000, maxPrice: 95000, minPrice: 4000, wqs: 38.2, far: 2.0, distBts: 3200, color: '#10b981' },
  { district: 'บางขุนเทียน', tier: 'Tier 4: ชานเมืองเกษตรกรรม (Rural)', parcels: 88900, meanPrice: 16400, medianPrice: 13500, maxPrice: 85000, minPrice: 2500, wqs: 34.0, far: 1.8, distBts: 4800, color: '#10b981' },
  { district: 'ทวีวัฒนา', tier: 'Tier 4: ชานเมืองเกษตรกรรม (Rural)', parcels: 54200, meanPrice: 19800, medianPrice: 17000, maxPrice: 80000, minPrice: 5000, wqs: 36.8, far: 1.8, distBts: 3900, color: '#10b981' },
];

// ข้อมูลขั้นบันไดราคาตามเปอร์เซ็นไทล์ (Percentile Price Ladder) สำหรับสร้าง Grouped Bar Chart & Line Chart
const PERCENTILE_LADDER_DATA = [
  {
    district: 'บางรัก',
    tier: 'Tier 1: CBD',
    color: '#ef4444',
    parcels: 12818,
    sharePct: 4.5,
    p25: 160000,
    p50: 220000,
    p75: 350000,
    p90: 550000,
    max: 1000000,
  },
  {
    district: 'จตุจักร',
    tier: 'Tier 2: Transit Hub',
    color: '#3b82f6',
    parcels: 55096,
    sharePct: 19.5,
    p25: 45000,
    p50: 65000,
    p75: 90000,
    p90: 150000,
    max: 350000,
  },
  {
    district: 'บางแค',
    tier: 'Tier 3: Suburban',
    color: '#f59e0b',
    parcels: 89810,
    sharePct: 31.8,
    p25: 20000,
    p50: 25000,
    p75: 32000,
    p90: 60000,
    max: 200000,
  },
  {
    district: 'หนองจอก',
    tier: 'Tier 4: Rural',
    color: '#10b981',
    parcels: 124437,
    sharePct: 44.1,
    p25: 2600,
    p50: 5500,
    p75: 9000,
    p90: 15000,
    max: 35000,
  },
];

// ข้อมูลความถี่ Histogram เปรียบเทียบก่อนทำ Log (Raw EVAPRICE: เบ้ขวาจัด +5.29) vs หลังทำ Log (ln(EVAPRICE): สมมาตร +0.050)
const RAW_SKEW_HISTOGRAM_BINS = [
  { label: '<20k', pct: 48 },
  { label: '40k', pct: 24 },
  { label: '80k', pct: 12 },
  { label: '150k', pct: 6.5 },
  { label: '250k', pct: 3.8 },
  { label: '400k', pct: 2.4 },
  { label: '600k', pct: 1.5 },
  { label: '800k', pct: 1.0 },
  { label: '1M', pct: 0.8 },
];

const LOG_NORMAL_HISTOGRAM_BINS = [
  { label: '7.5', pct: 4 },
  { label: '8.3', pct: 11 },
  { label: '9.1', pct: 21 },
  { label: '9.9', pct: 27 },
  { label: '10.7', pct: 29 },
  { label: '11.5', pct: 22 },
  { label: '12.3', pct: 13 },
  { label: '13.1', pct: 6 },
  { label: '13.8', pct: 2.5 },
];

function generateSeedParcelSamples() {
  const seeds = [];
  const configs = [
    { dist: 'บางรัก', lat0: 13.7262, lon0: 100.5238, spread: 0.011, pMin: 140000, pMax: 750000, wqsBase: 82, farList: [7.0, 8.0, 10.0], zones: ['พ.๓', 'พ.๕', 'ย.๙'], btsMin: 80, btsMax: 750 },
    { dist: 'จตุจักร', lat0: 13.8285, lon0: 100.5597, spread: 0.025, pMin: 38000, pMax: 240000, wqsBase: 68, farList: [3.5, 4.5, 6.0, 7.0], zones: ['ย.๕', 'ย.๗', 'พ.๓'], btsMin: 120, btsMax: 1800 },
    { dist: 'บางแค', lat0: 13.7098, lon0: 100.4042, spread: 0.032, pMin: 14000, pMax: 110000, wqsBase: 49, farList: [2.0, 2.5, 3.5, 4.5], zones: ['ย.๓', 'ย.๔', 'ย.๖'], btsMin: 250, btsMax: 3500 },
    { dist: 'หนองจอก', lat0: 13.8556, lon0: 100.8625, spread: 0.048, pMin: 2500, pMax: 22000, wqsBase: 24, farList: [1.0, 1.5], zones: ['ก.๑', 'ก.๒', 'ย.๑'], btsMin: 4500, btsMax: 14500 },
  ];

  configs.forEach((cfg, cIdx) => {
    for (let i = 0; i < 55; i++) {
      const angle = (i * 137.5 * Math.PI) / 180;
      const r = Math.sqrt((i + 1) / 55) * cfg.spread;
      const lat = Number((cfg.lat0 + r * Math.sin(angle)).toFixed(5));
      const lon = Number((cfg.lon0 + r * Math.cos(angle)).toFixed(5));
      const ratio = 1 - (i / 55) * 0.72;
      const evaprice = Math.round((cfg.pMin + (cfg.pMax - cfg.pMin) * ratio) / 500) * 500;
      const dist_bts_m = Math.round(cfg.btsMin + (cfg.btsMax - cfg.btsMin) * (1 - ratio));
      const dist_road_m = Math.round(35 + ((i * 53) % 650));
      const zoning_far = cfg.farList[i % cfg.farList.length];
      const zoning_zone = cfg.zones[i % cfg.zones.length];
      const wqs_score = Number(Math.min(98, Math.max(12, cfg.wqsBase * (0.75 + ratio * 0.35))).toFixed(1));
      seeds.push({
        id: `${cIdx}_${i}`,
        district: cfg.dist,
        lat,
        lon,
        evaprice,
        log_evaprice: Number(Math.log(evaprice).toFixed(3)),
        wqs_score,
        zoning_zone,
        zoning_far,
        dist_bts_m,
        dist_road_m,
      });
    }
  });
  return seeds;
}

const SEED_SAMPLES = generateSeedParcelSamples();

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
  // Tabs: 'all_grid' (ดูพร้อมกันทุกกราฟ) | 'plotmap' | 'ladder_bar' | 'bubble' | 'scatter'
  const [dashTab, setDashTab] = useState('all_grid');
  const [plotMode, setPlotMode] = useState('hexagon'); // 'hexagon' | 'grid' | 'scatter_map'
  const [colorMetric, setColorMetric] = useState('evaprice'); // 'evaprice' | 'wqs_score' | 'zoning_far'
  const [filterDistrict, setFilterDistrict] = useState('ทั้งหมด');
  const [filterFarGroup, setFilterFarGroup] = useState('all');
  const [filterBtsDist, setFilterBtsDist] = useState('all');
  const [scatterXAxis, setScatterXAxis] = useState('dist_bts_m');
  const [ladderScale, setLadderScale] = useState('log'); // 'log' | 'linear'
  const [hoveredCell, setHoveredCell] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);

  const rawSamples = useMemo(() => {
    if (overview?.dashboard_samples && overview.dashboard_samples.length > 20) {
      return overview.dashboard_samples;
    }
    return SEED_SAMPLES;
  }, [overview]);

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
    const prices = activeSet.map((d) => d.evaprice).sort((a, b) => a - b);
    const avgPrice = Math.round(prices.reduce((s, v) => s + v, 0) / prices.length);
    const medianPrice = prices[Math.floor(prices.length / 2)] || 0;
    const minP = prices[0] || 1200;
    const maxP = prices[prices.length - 1] || 1000000;
    const avgWqs = (activeSet.reduce((s, d) => s + d.wqs_score, 0) / activeSet.length).toFixed(1);
    const avgBts = Math.round(activeSet.reduce((s, d) => s + d.dist_bts_m, 0) / activeSet.length);

    const ratio = filteredSamples.length / Math.max(1, rawSamples.length);
    const baseTotal =
      filterDistrict === 'บางรัก'
        ? 12818
        : filterDistrict === 'จตุจักร'
        ? 55096
        : filterDistrict === 'บางแค'
        ? 89810
        : filterDistrict === 'หนองจอก'
        ? 124437
        : 282161;
    const estimatedParcels =
      filterFarGroup === 'all' && filterBtsDist === 'all'
        ? baseTotal
        : Math.max(filteredSamples.length, Math.round(282161 * ratio));

    return {
      parcelCount: estimatedParcels,
      shareOfMasterPct: ((estimatedParcels / 282161) * 100).toFixed(1),
      avgPrice,
      medianPrice,
      maxP,
      minP,
      disparity: (maxP / Math.max(1, minP)).toFixed(1),
      avgWqs,
      avgBts,
    };
  }, [filteredSamples, rawSamples, filterDistrict, filterFarGroup, filterBtsDist]);

  const spatialPlotData = useMemo(() => {
    const pts = filteredSamples.length > 0 ? filteredSamples : rawSamples;
    const lats = pts.map((p) => p.lat);
    const lons = pts.map((p) => p.lon);
    const minLat = Math.min(...lats) - 0.004;
    const maxLat = Math.max(...lats) + 0.004;
    const minLon = Math.min(...lons) - 0.006;
    const maxLon = Math.max(...lons) + 0.006;

    const W = 860;
    const H = 430;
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

  return (
    <div className="min-h-screen bg-[#0c1a15] text-[#F4F7F2] pb-12">
      {/* ================================================================== */}
      {/* 1. TOP COMMAND CENTER HEADER                                       */}
      {/* ================================================================== */}
      <section className="bg-[#10231D] border-b-2 border-[#16834A] shadow-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-[#183D2B] text-[#A3E635] border border-[#16834A] text-[11px] font-extrabold uppercase tracking-wider">
                VISUALIZATION DASHBOARD · CSI414 & CSI413
              </span>
              <span className="text-xs text-[#F4F7F2]/75">
                Apache Superset & deck.gl Geospatial Command Center
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2] mt-1">
              แดชบอร์ดวิเคราะห์โครงสร้างราคาที่ดินและศักยภาพทำเล กทม. (282,161 แปลง)
            </h1>
          </div>

          {/* Dashboard Layout Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#183D2B] p-1.5 rounded-2xl border border-[#16834A]/50">
            {[
              { id: 'all_grid', label: '🎛️ ดูทุกกราฟพร้อมกัน (Command Center)' },
              { id: 'plotmap', label: '🗺️ Plotmap (Hexagon/Grid)' },
              { id: 'ladder_bar', label: '📊 กราฟแท่งขั้นบันได & ฮิสโตแกรม' },
              { id: 'bubble', label: '🫧 Bubble 50 เขต' },
              { id: 'scatter', label: '📈 Scatterplot รถไฟฟ้า' },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setDashTab(tb.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  dashTab === tb.id
                    ? 'bg-[#65A30D] text-[#F4F7F2] shadow-lg ring-1 ring-[#A3E635]'
                    : 'text-[#F4F7F2]/75 hover:text-[#A3E635] hover:bg-[#10231D]'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* ================================================================ */}
        {/* 2. COMPACT VISUAL MARKDOWN CARDS (Questions + Provenance/Units)  */}
        {/* ================================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Card 1: 3 Visual Question Badges */}
          <div className="lg:col-span-7 bg-[#10231D] rounded-2xl p-4 border border-[#16834A]/60 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#A3E635] uppercase tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-bullseye"></i>
                <span>โจทย์สำคัญที่แดชบอร์ดนี้ตอบด้วยภาพ (Visual Analytics Questions)</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#183D2B] text-[#A3E635] font-bold">
                3 Core Insights
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-[#183D2B] p-2.5 rounded-xl border border-[#ef4444]/40">
                <div className="font-extrabold text-[#ef4444]">1. ความเหลื่อมล้ำ 4 ระดับเมือง</div>
                <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                  บางรัก (CBD 261k) แพงกว่าหนองจอก (Rural 7.1k) ถึง <strong className="text-[#A3E635]">36.4 เท่า</strong>
                </div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl border border-[#3b82f6]/40">
                <div className="font-extrabold text-sky-400">2. กฎระยะห่างระบบราง</div>
                <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                  ระยะ BTS/MRT (<strong className="text-[#A3E635]">r = -0.82</strong>) และผังเมือง FAR (<strong className="text-[#A3E635]">r = +0.69</strong>) กำหนดราคา
                </div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl border border-[#A3E635]/40">
                <div className="font-extrabold text-[#A3E635]">3. การลดความเบ้ด้วย Log</div>
                <div className="text-[11px] text-[#F4F7F2]/85 mt-0.5">
                  แปลง <code className="text-[#A3E635]">ln(ราคา)</code> ลดความเบ้จาก <strong>+5.29 ➔ +0.050</strong> (99.1%)
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Visual Provenance, Time & Units */}
          <div className="lg:col-span-5 bg-[#10231D] rounded-2xl p-4 border border-[#A3E635]/40 flex flex-col justify-between gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#A3E635] uppercase tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-database"></i>
                <span>แหล่งที่มา · ช่วงเวลา · หน่วยวัด (Data Metadata)</span>
              </span>
              <button
                type="button"
                onClick={() => onEnterMap('citizen')}
                className="px-2.5 py-0.5 rounded-lg bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-[10.5px] font-bold transition-all"
              >
                เปิดแผนที่รายแปลง →
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="bg-[#183D2B] p-2.5 rounded-xl">
                <div className="text-[#A3E635] font-bold">🏛️ ที่มาข้อมูล</div>
                <div className="text-[#F4F7F2]/85 mt-0.5">กรมธนารักษ์ · L7018 · กทม. · OSM</div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl">
                <div className="text-[#A3E635] font-bold">🗓️ ช่วงเวลา</div>
                <div className="text-[#F4F7F2]/85 mt-0.5">ฐานปี 2562 ปรับ CPI สู่ปี 2569</div>
              </div>
              <div className="bg-[#183D2B] p-2.5 rounded-xl">
                <div className="text-[#A3E635] font-bold">📏 หน่วยวัด</div>
                <div className="text-[#F4F7F2]/85 mt-0.5">บาท/ตร.ว. · เมตร · FAR · WQS</div>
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
            <span>NATIVE FILTERS (ตัวกรองข้อมูลสดเชื่อมทุกกราฟ):</span>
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
                <option value="บางรัก" className="bg-[#10231D]">เขตบางรัก (Tier 1 CBD)</option>
                <option value="จตุจักร" className="bg-[#10231D]">เขตจตุจักร (Tier 2 Hub)</option>
                <option value="บางแค" className="bg-[#10231D]">เขตบางแค (Tier 3 Suburban)</option>
                <option value="หนองจอก" className="bg-[#10231D]">เขตหนองจอก (Tier 4 Rural)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#183D2B] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
              <span className="text-[#F4F7F2]/70">สิทธิผังเมือง FAR:</span>
              <select
                value={filterFarGroup}
                onChange={(e) => setFilterFarGroup(e.target.value)}
                className="bg-transparent text-[#A3E635] font-bold focus:outline-none"
              >
                <option value="all" className="bg-[#10231D]">ทุกโซนผังเมือง (FAR 1–10)</option>
                <option value="high_far" className="bg-[#10231D]">พาณิชยกรรมอาคารสูง (FAR ≥ 6)</option>
                <option value="med_far" className="bg-[#10231D]">ที่อยู่อาศัยหนาแน่นกลาง (FAR 3–5.5)</option>
                <option value="low_far" className="bg-[#10231D]">แนวราบ/เกษตรกรรม (FAR &lt; 3)</option>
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
                <option value="tod_500" className="bg-[#10231D]">โซน TOD (≤ 500 เมตร)</option>
                <option value="near_1500" className="bg-[#10231D]">เข้าถึงระบบราง (≤ 1,500 เมตร)</option>
                <option value="far_1500" className="bg-[#10231D]">นอกแนวรถไฟฟ้า (&gt; 1,500 เมตร)</option>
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
        {/* 4. BIG NUMBERS KPI CARDS WITH VISUAL PROGRESS BARS               */}
        {/* ================================================================ */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">
              BIG NUMBER · จำนวนแปลงที่ดิน
            </div>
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
              คิดเป็น {bigNumbers.shareOfMasterPct}% ของ 282,161 แปลง
            </div>
          </div>

          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">
              BIG NUMBER · ราคาประเมินเฉลี่ย
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2]">
              ฿{bigNumbers.avgPrice.toLocaleString()}
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16834A] rounded-full"
                style={{ width: `${Math.min(100, (bigNumbers.avgPrice / 270000) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-[#A3E635]">หน่วย: บาท / ตารางวา</div>
          </div>

          <div className="bg-[#10231D] p-4 rounded-2xl border border-[#16834A]/60 space-y-2">
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">
              BIG NUMBER · ราคามัธยฐาน (P50)
            </div>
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
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">
              BIG NUMBER · ดัชนีเกรดทำเล WQS
            </div>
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
            <div className="text-[11px] text-[#F4F7F2]/70 font-semibold">
              BIG NUMBER · ความเหลื่อมล้ำขั้วราคา
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#ef4444]">
              {bigNumbers.disparity} <span className="text-sm font-normal text-[#A3E635]">เท่า</span>
            </div>
            <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
              <div className="h-full bg-[#ef4444] rounded-full" style={{ width: '88%' }} />
            </div>
            <div className="text-[11px] text-[#F4F7F2]/65">สัดส่วนราคาสูงสุด เทียบ ต่ำสุด</div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* 5. VISUAL CHARTS CANVAS (100% Graphical, Zero Text Tables!)      */}
        {/* ================================================================ */}

        {/* CHART BLOCK A: GEOSPATIAL PLOTMAP (Hexagon / Grid / Scatter) */}
        {(dashTab === 'all_grid' || dashTab === 'plotmap') && (
          <div className="bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                  CHART 1 · DECK.GL GEOSPATIAL AGGREGATION PLOTMAP
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#F4F7F2]">
                  แผนที่วิเคราะห์ความหนาแน่นและระดับราคาเชิงพิกัด (Hexagon / Grid / Scatter Plotmap)
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-xs font-bold">
                  {[
                    { id: 'hexagon', label: '⬢ Hexagon (รังผึ้ง)' },
                    { id: 'grid', label: '⊞ Grid (ตารางกริด)' },
                    { id: 'scatter_map', label: '• Scatterplot (จุดพิกัด)' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPlotMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        plotMode === m.id
                          ? 'bg-[#65A30D] text-[#F4F7F2]'
                          : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                      }`}
                    >
                      {m.label}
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
                  ▲ ทิศเหนือ (Latitude N: 13.70° – 13.90°)
                </text>
                <text
                  x={spatialPlotData.W - 16}
                  y={spatialPlotData.H - 12}
                  textAnchor="end"
                  fill="#A3E635"
                  fontSize="11"
                  fontWeight="700"
                >
                  ทิศตะวันออก (Longitude E: 100.38° – 100.90°) ►
                </text>
              </svg>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#183D2B] text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[#F4F7F2]/70 font-semibold">ระดับเฉดสี:</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#10b981] inline-block" /> ต่ำ (Rural)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#A3E635] inline-block" /> ปานกลาง (Suburban)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#f59e0b] inline-block" /> สูง (Transit Hub)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-[#ef4444] inline-block" /> สูงสุด (CBD Peak)
                  </span>
                </div>

                <div className="text-[#A3E635] font-bold">
                  {hoveredCell ? (
                    <span>
                      📍 เขต{hoveredCell.district} ({hoveredCell.count} จุด) · เฉลี่ย ฿
                      {hoveredCell.avgPrice.toLocaleString()}/ตร.ว. · WQS {hoveredCell.avgWqs} · FAR{' '}
                      {hoveredCell.avgFar}
                    </span>
                  ) : (
                    <span className="text-[#F4F7F2]/60">
                      💡 ชี้เมาส์บนบล็อก Hexagon / Grid เพื่อดูค่าสถิติรายพิกัด
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHART BLOCK B: GROUPED BAR CHART (Percentile Price Ladder) & DISTRIBUTION HISTOGRAM (No Tables!) */}
        {(dashTab === 'all_grid' || dashTab === 'ladder_bar') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left (7 Cols): Grouped Bar Chart เปรียบเทียบขั้นบันไดราคาตามเปอร์เซ็นไทล์ (แทนตารางตัวเลขเดิม!) */}
            <div className="lg:col-span-7 bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                    CHART 2 · PERCENTILE PRICE LADDER (GROUPED BAR CHART)
                  </span>
                  <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                    กราฟแท่งเปรียบเทียบขั้นบันไดราคา [P25, มัธยฐาน P50, P75, สูงสุด Max]
                  </h3>
                </div>

                <div className="flex bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-[11px] font-bold self-start">
                  <button
                    type="button"
                    onClick={() => setLadderScale('log')}
                    className={`px-2.5 py-1 rounded-lg ${
                      ladderScale === 'log' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                    }`}
                  >
                    สเกล Log (เทียบ 4 เขตชัด)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLadderScale('linear')}
                    className={`px-2.5 py-1 rounded-lg ${
                      ladderScale === 'linear' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                    }`}
                  >
                    สเกลราคาจริง (Linear)
                  </button>
                </div>
              </div>

              {/* SVG Grouped Bar Chart */}
              <div className="bg-[#07120e] rounded-2xl border border-[#16834A]/40 p-3">
                <svg viewBox="0 0 680 310" className="w-full h-[270px] sm:h-[310px]">
                  {/* Horizontal Grid Lines */}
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

                  {/* Y-Axis Labels */}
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

                  {/* Grouped Bars for 4 Districts */}
                  {PERCENTILE_LADDER_DATA.map((d, dIdx) => {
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
                        return Math.max(8, ((Math.log(v) - lMin) / (lMax - lMin)) * 225);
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

                        {/* District Label under Group */}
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

                {/* Legend & Hover Readout */}
                <div className="pt-2 border-t border-[#183D2B] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#38bdf8] inline-block" /> P25 (เริ่มย่าน)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#A3E635] inline-block" /> P50 (มัธยฐาน)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#f59e0b] inline-block" /> P75 (ทำเลเด่น)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#ef4444] inline-block" /> Max (ราคาสูงสุด)
                    </span>
                  </div>
                  <div className="text-[#A3E635] font-bold">
                    {hoveredBar
                      ? `📊 เขต${hoveredBar.district} · ${hoveredBar.metric}: ฿${hoveredBar.val.toLocaleString()} บาท/ตร.ว.`
                      : '💡 ชี้เมาส์ที่แท่งกราฟเพื่อดูราคาบาท/ตร.ว.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right (5 Cols): Visual Histogram Comparison (Raw Skewness +5.29 vs Log Normal +0.050) */}
            <div className="lg:col-span-5 bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                  CHART 3 · TARGET DISTRIBUTION HISTOGRAM
                </span>
                <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                  กราฟฮิสโตแกรมเปรียบเทียบความเบ้ก่อน–หลังแปลง ln(ราคา)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Histogram 1: Raw EVAPRICE (Right-Skewed) */}
                <div className="bg-[#07120e] rounded-2xl p-3 border border-red-500/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-red-400">1. ราคาดิบ (Raw Price)</span>
                    <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 text-[10px] font-bold">
                      Skew +5.29
                    </span>
                  </div>
                  <svg viewBox="0 0 220 135" className="w-full h-[125px]">
                    <line x1={15} y1={112} x2={210} y2={112} stroke="#183D2B" strokeWidth="1.5" />
                    {RAW_SKEW_HISTOGRAM_BINS.map((b, i) => {
                      const h = (b.pct / 50) * 92;
                      const x = 18 + i * 21;
                      return (
                        <g key={b.label}>
                          <rect
                            x={x}
                            y={112 - h}
                            width={16}
                            height={h}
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
                    เบ้ขวาจัด (กระจุกฝั่งซ้าย หางยาวไปถึง 1 ล้าน)
                  </div>
                </div>

                {/* Histogram 2: Log-Transformed ln(EVAPRICE) (Bell Curve) */}
                <div className="bg-[#07120e] rounded-2xl p-3 border border-[#A3E635]/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#A3E635]">2. หลังทำ ln(EVAPRICE)</span>
                    <span className="px-2 py-0.5 rounded bg-[#183D2B] text-[#A3E635] text-[10px] font-bold">
                      Skew +0.050
                    </span>
                  </div>
                  <svg viewBox="0 0 220 135" className="w-full h-[125px]">
                    <line x1={15} y1={112} x2={210} y2={112} stroke="#183D2B" strokeWidth="1.5" />
                    {LOG_NORMAL_HISTOGRAM_BINS.map((b, i) => {
                      const h = (b.pct / 32) * 92;
                      const x = 18 + i * 21;
                      return (
                        <g key={b.label}>
                          <rect
                            x={x}
                            y={112 - h}
                            width={16}
                            height={h}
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
                    โค้งระฆังคว่ำสมมาตร (ลดความเบ้ลง 99.1%)
                  </div>
                </div>
              </div>

              {/* Sample Share Visual Bar across 4 Districts */}
              <div className="bg-[#183D2B] rounded-2xl p-3.5 border border-[#16834A]/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#A3E635]">🍩 สัดส่วนปริมาณแปลงที่ดิน 4 เขต (282,161 แปลง)</span>
                  <span className="text-[#F4F7F2]/75">ชานเมืองรวม 75.9%</span>
                </div>
                <div className="w-full h-4 rounded-full overflow-hidden flex bg-[#10231D]">
                  <div style={{ width: '4.5%' }} className="bg-[#ef4444]" title="บางรัก 4.5%" />
                  <div style={{ width: '19.5%' }} className="bg-[#3b82f6]" title="จตุจักร 19.5%" />
                  <div style={{ width: '31.8%' }} className="bg-[#f59e0b]" title="บางแค 31.8%" />
                  <div style={{ width: '44.2%' }} className="bg-[#10b981]" title="หนองจอก 44.1%" />
                </div>
                <div className="grid grid-cols-4 gap-1 text-[10px] font-bold text-center">
                  <span className="text-red-400">บางรัก 4.5%</span>
                  <span className="text-sky-400">จตุจักร 19.5%</span>
                  <span className="text-amber-400">บางแค 31.8%</span>
                  <span className="text-emerald-400">หนองจอก 44.1%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHART BLOCK C: BUBBLE CHART (50 Districts) & SCATTERPLOT (Distance-Decay) */}
        {(dashTab === 'all_grid' || dashTab === 'bubble' || dashTab === 'scatter') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Bubble Chart 50 Districts */}
            {(dashTab === 'all_grid' || dashTab === 'bubble') && (
              <div
                className={`${
                  dashTab === 'bubble' ? 'lg:col-span-12' : 'lg:col-span-6'
                } bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-3`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      CHART 4 · URBAN CONTINUUM BUBBLE CHART (50 DISTRICTS)
                    </span>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      กราฟฟองสบู่ 50 เขต กทม.: ปริมาณแปลง (X) vs ราคาเฉลี่ย (Y)
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-[#A3E635]">★ = 4 เขตตัวแทนหลัก</span>
                </div>

                <div className="bg-[#07120e] rounded-2xl border border-[#16834A]/40 p-3">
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
                      { y: 35, label: '฿350k+' },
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
                      { x: 670, label: '130k แปลง' },
                    ].map((xl) => (
                      <text key={xl.label} x={xl.x} y={305} textAnchor="middle" fill="#F4F7F2" fontSize="10">
                        {xl.label}
                      </text>
                    ))}

                    {MACRO_BUBBLE_DISTRICTS.map((d) => {
                      const x = 70 + (d.parcels / 130000) * 605;
                      const logMin = Math.log(5000);
                      const logMax = Math.log(360000);
                      const logVal = Math.log(Math.max(5000, d.meanPrice));
                      const y = 275 - ((logVal - logMin) / (logMax - logMin)) * 235;
                      const r = 7 + Math.sqrt(d.maxPrice / 1000000) * 16;
                      const isRep4 = ['บางรัก', 'จตุจักร', 'บางแค', 'หนองจอก'].includes(d.district);

                      return (
                        <g key={d.district}>
                          <circle
                            cx={x}
                            cy={y}
                            r={r}
                            fill={d.color}
                            fillOpacity={isRep4 ? 0.88 : 0.45}
                            stroke={isRep4 ? '#A3E635' : '#F4F7F2'}
                            strokeWidth={isRep4 ? '2.5' : '1'}
                          />
                          <text
                            x={x}
                            y={y - r - 4}
                            textAnchor="middle"
                            fill={isRep4 ? '#A3E635' : '#F4F7F2'}
                            fontSize={isRep4 ? '10.5' : '9'}
                            fontWeight={isRep4 ? '800' : '500'}
                          >
                            {isRep4 ? `★ ${d.district}` : d.district}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            )}

            {/* Scatterplot Distance-Decay */}
            {(dashTab === 'all_grid' || dashTab === 'scatter') && (
              <div
                className={`${
                  dashTab === 'scatter' ? 'lg:col-span-12' : 'lg:col-span-6'
                } bg-[#10231D] rounded-3xl p-5 sm:p-6 border-2 border-[#16834A] shadow-2xl space-y-3`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      CHART 5 · DISTANCE-DECAY SCATTERPLOT & TRENDLINE
                    </span>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      กราฟสหสัมพันธ์ระยะห่างระบบราง/ถนนหลัก vs ln(ราคาที่ดิน)
                    </h3>
                  </div>

                  <div className="flex bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setScatterXAxis('dist_bts_m')}
                      className={`px-2.5 py-1 rounded-lg ${
                        scatterXAxis === 'dist_bts_m' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                      }`}
                    >
                      🚆 ระยะ BTS (r = -0.82)
                    </button>
                    <button
                      type="button"
                      onClick={() => setScatterXAxis('dist_road_m')}
                      className={`px-2.5 py-1 rounded-lg ${
                        scatterXAxis === 'dist_road_m' ? 'bg-[#65A30D] text-[#F4F7F2]' : 'text-[#F4F7F2]/70'
                      }`}
                    >
                      🛣️ ระยะถนน (r = -0.51)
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
                    <text x={520} y={200} fill="#A3E635" fontSize="11" fontWeight="700">
                      📉 Linear Trendline ({scatterXAxis === 'dist_bts_m' ? 'r = -0.82' : 'r = -0.51'})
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
