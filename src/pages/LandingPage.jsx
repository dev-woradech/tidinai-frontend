import React, { useMemo, useState } from 'react';

// ============================================================================
// ข้อมูลตัวอย่างมาตรฐาน (Fallback / Seed Dataset สำหรับ Dashboard 240 จุด + 50 เขต)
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

// สร้างข้อมูลจำลองพิกัดจริง 4 เขตตัวแทน หาก API ยังโหลดไม่เสร็จ (Zero-latency fallback)
function generateSeedParcelSamples() {
  const seeds = [];
  const configs = [
    { dist: 'บางรัก', lat0: 13.7262, lon0: 100.5238, spread: 0.011, pMin: 140000, pMax: 750000, wqsBase: 82, farList: [7.0, 8.0, 10.0], zones: ['พ.๓', 'พ.๕', 'ย.๙'], btsMin: 80, btsMax: 750 },
    { dist: 'จตุจักร', lat0: 13.8285, lon0: 100.5597, spread: 0.025, pMin: 38000, pMax: 240000, wqsBase: 68, farList: [3.5, 4.5, 6.0, 7.0], zones: ['ย.๕', 'ย.๗', 'พ.๓'], btsMin: 120, btsMax: 1800 },
    { dist: 'บางแค', lat0: 13.7098, lon0: 100.4042, spread: 0.032, pMin: 14000, pMax: 110000, wqsBase: 49, farList: [2.0, 2.5, 3.5, 4.5], zones: ['ย.๓', 'ย.๔', 'ย.๖'], btsMin: 250, btsMax: 3500 },
    { dist: 'หนองจอก', lat0: 13.8556, lon0: 100.8625, spread: 0.048, pMin: 2500, pMax: 22000, wqsBase: 24, farList: [1.0, 1.5], zones: ['ก.๑', 'ก.๒', 'ย.๑'], btsMin: 4500, btsMax: 14500 },
  ];

  configs.forEach((cfg, cIdx) => {
    for (let i = 0; i < 45; i++) {
      const angle = (i * 137.5 * Math.PI) / 180;
      const r = Math.sqrt((i + 1) / 45) * cfg.spread;
      const lat = Number((cfg.lat0 + r * Math.sin(angle)).toFixed(5));
      const lon = Number((cfg.lon0 + r * Math.cos(angle)).toFixed(5));
      const ratio = 1 - (i / 45) * 0.72;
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

// ฟังก์ชันสร้างจุด Polygon 6 เหลี่ยม (Hexagon) สำหรับ deck.gl-style Hexbin Plotmap
function hexPoints(cx, cy, radius) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

// ฟังก์ชันแปลงค่าตัวเลขเป็นเฉดสี deck.gl Viridis / Heat Palette
function valueToDeckColor(val, minVal, maxVal) {
  const t = Math.max(0, Math.min(1, (val - minVal) / Math.max(1e-6, maxVal - minVal)));
  if (t < 0.25) return '#10b981'; // Emerald (Low)
  if (t < 0.5) return '#A3E635';  // Lime (Medium-Low)
  if (t < 0.75) return '#f59e0b'; // Amber (Medium-High)
  return '#ef4444';               // Crimson (High / CBD Peak)
}

export default function LandingPage({
  overview,
  onEnterMap,
  onJumpDistrict,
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

  // ==========================================================================
  // NATIVE FILTERS & DASHBOARD STATE (Apache Superset / CSI414 Standard)
  // ==========================================================================
  const [dashTab, setDashTab] = useState('plotmap'); // 'plotmap' | 'bubble' | 'scatter' | 'ladder'
  const [plotMode, setPlotMode] = useState('hexagon'); // 'hexagon' | 'grid' | 'scatter_map'
  const [colorMetric, setColorMetric] = useState('evaprice'); // 'evaprice' | 'wqs_score' | 'zoning_far'
  const [filterDistrict, setFilterDistrict] = useState('ทั้งหมด');
  const [filterFarGroup, setFilterFarGroup] = useState('all'); // 'all' | 'high_far' | 'med_far' | 'low_far'
  const [filterBtsDist, setFilterBtsDist] = useState('all'); // 'all' | 'tod_500' | 'near_1500' | 'far_1500'
  const [scatterXAxis, setScatterXAxis] = useState('dist_bts_m'); // 'dist_bts_m' | 'dist_road_m'
  const [hoveredCell, setHoveredCell] = useState(null);

  const rawSamples = useMemo(() => {
    if (overview?.dashboard_samples && overview.dashboard_samples.length > 20) {
      return overview.dashboard_samples;
    }
    return SEED_SAMPLES;
  }, [overview]);

  // กรองข้อมูลด้วย Native Filters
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

  // คำนวณ Big Numbers KPI สดตามตัวกรอง Native Filters
  const bigNumbers = useMemo(() => {
    const activeSet = filteredSamples.length > 0 ? filteredSamples : rawSamples;
    const prices = activeSet.map((d) => d.evaprice).sort((a, b) => a - b);
    const avgPrice = Math.round(prices.reduce((s, v) => s + v, 0) / prices.length);
    const medianPrice = prices[Math.floor(prices.length / 2)] || 0;
    const minP = prices[0] || 1200;
    const maxP = prices[prices.length - 1] || 1000000;
    const avgWqs = (activeSet.reduce((s, d) => s + d.wqs_score, 0) / activeSet.length).toFixed(1);
    const avgBts = Math.round(activeSet.reduce((s, d) => s + d.dist_bts_m, 0) / activeSet.length);

    // คำนวณจำนวนแปลงจริงตามสัดส่วนในฐานข้อมูล 282,161 แปลง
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
      sampleCount: filteredSamples.length,
      avgPrice,
      medianPrice,
      maxP,
      minP,
      disparity: (maxP / Math.max(1, minP)).toFixed(1),
      avgWqs,
      avgBts,
    };
  }, [filteredSamples, rawSamples, filterDistrict, filterFarGroup, filterBtsDist]);

  // คำนวณกริดพิกัด Hexagon / Grid Cells สำหรับ deck.gl-Style Plotmap (SVG Viewport 760x380)
  const spatialPlotData = useMemo(() => {
    const pts = filteredSamples.length > 0 ? filteredSamples : rawSamples;
    const lats = pts.map((p) => p.lat);
    const lons = pts.map((p) => p.lon);
    const minLat = Math.min(...lats) - 0.004;
    const maxLat = Math.max(...lats) + 0.004;
    const minLon = Math.min(...lons) - 0.006;
    const maxLon = Math.max(...lons) + 0.006;

    const W = 760;
    const H = 360;
    const padX = 48;
    const padY = 32;

    const project = (lat, lon) => {
      const x = padX + ((lon - minLon) / Math.max(0.001, maxLon - minLon)) * (W - padX * 2);
      const y = H - padY - ((lat - minLat) / Math.max(0.001, maxLat - minLat)) * (H - padY * 2);
      return [x, y];
    };

    const metricVals = pts.map((p) => p[colorMetric] || 0);
    const minM = Math.min(...metricVals);
    const maxM = Math.max(...metricVals);

    // 1. Projected raw points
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

    // 2. Aggregated Hexagon / Grid Bins (deck.gl Hexbin & Grid aggregation)
    const cellSize = plotMode === 'hexagon' ? 28 : 32;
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
                    <span>พยากรณ์ราคาอนาคต 1–10 ปี</span>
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
      {/* 2. INTERACTIVE ANALYTICS DASHBOARD (Apache Superset / deck.gl Style) */}
      {/* ==================================================================== */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="bg-[#10231D] text-[#F4F7F2] rounded-3xl border-2 border-[#16834A] shadow-2xl overflow-hidden">
          {/* Dashboard Header Bar */}
          <div className="bg-[#183D2B] px-5 sm:px-7 py-5 border-b border-[#16834A]/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#10231D] text-[#A3E635] border border-[#16834A] text-[10px] font-bold uppercase tracking-widest">
                  INTERACTIVE DATA VISUALIZATION DASHBOARD
                </span>
                <span className="text-xs text-[#F4F7F2]/70 font-medium hidden sm:inline">
                  · มาตรฐาน Apache Superset & deck.gl Spatial Analytics
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#F4F7F2] mt-1">
                แดชบอร์ดวิเคราะห์โครงสร้างราคาที่ดินและศักยภาพทำเลกรุงเทพมหานคร
              </h2>
            </div>

            {/* Dashboard Visualization Mode Tabs */}
            <div className="flex flex-wrap gap-1.5 bg-[#10231D] p-1.5 rounded-2xl border border-[#16834A]/40">
              {[
                { id: 'plotmap', label: '🗺️ Plotmap (Hexagon / Grid)', icon: 'fa-cubes' },
                { id: 'bubble', label: '🫧 Bubble Chart (50 เขต)', icon: 'fa-circle-nodes' },
                { id: 'scatter', label: '📈 Scatterplot (Distance-Decay)', icon: 'fa-chart-scatter' },
                { id: 'ladder', label: '📊 ขั้นบันไดราคา & Skewness', icon: 'fa-chart-column' },
              ].map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => setDashTab(tb.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    dashTab === tb.id
                      ? 'bg-[#65A30D] text-[#F4F7F2] shadow-md ring-1 ring-[#A3E635]'
                      : 'text-[#F4F7F2]/75 hover:text-[#A3E635] hover:bg-[#183D2B]'
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-6">
            {/* 2.1 TWO MARKDOWN EXPLANATION BOXES (Questions Answered + Provenance/Time/Units) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Markdown Box 1: แดชบอร์ดนี้ตอบคำถามอะไร? */}
              <div className="lg:col-span-7 bg-[#183D2B]/90 rounded-2xl p-4 sm:p-5 border border-[#16834A]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#A3E635] uppercase tracking-wider flex items-center gap-1.5">
                    <i className="fa-solid fa-circle-question"></i>
                    <span>MARKDOWN · แดชบอร์ดนี้ตอบคำถามสำคัญอะไรบ้าง? (Analytical Questions)</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#10231D] text-[#F4F7F2]/70">
                    Executive Summary
                  </span>
                </div>
                <ul className="text-xs sm:text-sm text-[#F4F7F2]/90 space-y-1.5 leading-relaxed">
                  <li>
                    <strong className="text-[#A3E635]">1. โครงสร้างราคา 4 ระดับเมือง (Urban Continuum):</strong>{' '}
                    ทำไมราคาที่ดินเขตศูนย์กลางธุรกิจ (บางรัก เฉลี่ย 2.61 แสนบาท/ตร.ว.) จึงสูงกว่าชานเมืองเกษตรกรรม (หนองจอก 7.1 พันบาท/ตร.ว.) ถึง <strong>36.4 เท่า</strong>?
                  </li>
                  <li>
                    <strong className="text-[#A3E635]">2. อิทธิพลของระบบรางและผังเมือง (TOD & Zoning Impact):</strong>{' '}
                    ระยะห่างจากสถานีรถไฟฟ้า BTS/MRT (<code className="text-[#A3E635]">r = -0.82</code>) และสัดส่วนพื้นที่อาคารรวม FAR (<code className="text-[#A3E635]">r = +0.69</code>) ขับเคลื่อนมูลค่าที่ดินอย่างไร?
                  </li>
                  <li>
                    <strong className="text-[#A3E635]">3. การกระจายตัวเชิงพื้นที่ (Spatial Density & Hexbin):</strong>{' '}
                    จุดกระจุกตัวของแปลงที่ดินเกรด A (WQS ≥ 80) อยู่บริเวณพิกัดระวางใด และทำไมต้องใช้ Log-Transformation ก่อนเทรนโมเดล AI?
                  </li>
                </ul>
              </div>

              {/* Markdown Box 2: ที่มาของข้อมูล ช่วงเวลา และหน่วยวัด */}
              <div className="lg:col-span-5 bg-[#183D2B]/90 rounded-2xl p-4 sm:p-5 border border-[#A3E635]/40 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#A3E635] uppercase tracking-wider flex items-center gap-1.5">
                    <i className="fa-solid fa-database"></i>
                    <span>MARKDOWN · ที่มาข้อมูล · ช่วงเวลา · หน่วยวัด</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#10231D] text-[#A3E635]">
                    Data Governance
                  </span>
                </div>
                <div className="space-y-1.5 text-[#F4F7F2]/85">
                  <div className="flex justify-between gap-2 py-1 border-b border-[#10231D]">
                    <span className="text-[#F4F7F2]/65">🏛️ แหล่งที่มาข้อมูล:</span>
                    <span className="font-semibold text-right">กรมธนารักษ์ · กรมแผนที่ทหาร L7018 · กทม. · OSM</span>
                  </div>
                  <div className="flex justify-between gap-2 py-1 border-b border-[#10231D]">
                    <span className="text-[#F4F7F2]/65">🗓️ ช่วงเวลาข้อมูล:</span>
                    <span className="font-semibold text-right text-[#A3E635]">
                      ฐานปี พ.ศ. 2562 ➔ ปรับปรุงดัชนี CPI สู่ปี พ.ศ. 2569
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 py-1">
                    <span className="text-[#F4F7F2]/65">📏 หน่วยวัดมาตรฐาน:</span>
                    <span className="font-semibold text-right">
                      ราคา: บาท/ตร.ว. | ระยะทาง: เมตร | FAR: เท่า | WQS: 0–100
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2.2 NATIVE FILTERS BAR (Interactive Cross-Filtering) */}
            <div className="bg-[#183D2B] rounded-2xl p-4 border border-[#16834A]/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#A3E635]">
                <i className="fa-solid fa-filter"></i>
                <span>NATIVE FILTERS (ตัวกรองข้อมูลสด):</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
                {/* Filter 1: District */}
                <div className="flex items-center gap-1.5 bg-[#10231D] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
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

                {/* Filter 2: Zoning FAR */}
                <div className="flex items-center gap-1.5 bg-[#10231D] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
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

                {/* Filter 3: Distance to BTS/MRT */}
                <div className="flex items-center gap-1.5 bg-[#10231D] px-3 py-1.5 rounded-xl border border-[#16834A]/50 text-xs">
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
                  className="px-3 py-1.5 rounded-xl bg-[#10231D] hover:bg-[#65A30D] text-[#F4F7F2] text-xs font-bold border border-[#16834A]/40 transition-all"
                >
                  <i className="fa-solid fa-rotate-left mr-1 text-[#A3E635]"></i>
                  ล้างตัวกรอง
                </button>
              </div>
            </div>

            {/* 2.3 BIG NUMBERS KPI CARDS (Dynamic Updates with Native Filters) */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
              <div className="bg-[#183D2B] p-4 rounded-2xl border border-[#16834A]/50">
                <div className="text-[11px] text-[#F4F7F2]/70 font-medium">
                  BIG NUMBER · จำนวนแปลงที่ดิน
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#A3E635] mt-1">
                  {bigNumbers.parcelCount.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#F4F7F2]/65 mt-0.5">
                  หน่วย: แปลง (จาก 282,161 แปลง)
                </div>
              </div>

              <div className="bg-[#183D2B] p-4 rounded-2xl border border-[#16834A]/50">
                <div className="text-[11px] text-[#F4F7F2]/70 font-medium">
                  BIG NUMBER · ราคาประเมินเฉลี่ย
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2] mt-1">
                  ฿{bigNumbers.avgPrice.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#A3E635] mt-0.5">
                  หน่วย: บาท / ตารางวา
                </div>
              </div>

              <div className="bg-[#183D2B] p-4 rounded-2xl border border-[#16834A]/50">
                <div className="text-[11px] text-[#F4F7F2]/70 font-medium">
                  BIG NUMBER · ราคามัธยฐาน (P50)
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#A3E635] mt-1">
                  ฿{bigNumbers.medianPrice.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#F4F7F2]/65 mt-0.5">
                  ช่วง: ฿{bigNumbers.minP.toLocaleString()} – ฿{bigNumbers.maxP.toLocaleString()}
                </div>
              </div>

              <div className="bg-[#183D2B] p-4 rounded-2xl border border-[#16834A]/50">
                <div className="text-[11px] text-[#F4F7F2]/70 font-medium">
                  BIG NUMBER · ดัชนีเกรดทำเล WQS
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#F4F7F2] mt-1">
                  {bigNumbers.avgWqs}{' '}
                  <span className="text-sm font-normal text-[#A3E635]">/ 100</span>
                </div>
                <div className="text-[11px] text-[#F4F7F2]/65 mt-0.5">
                  ห่างรถไฟฟ้าเฉลี่ย {bigNumbers.avgBts.toLocaleString()} ม.
                </div>
              </div>

              <div className="bg-[#183D2B] p-4 rounded-2xl border border-[#16834A]/50 col-span-2 md:col-span-1">
                <div className="text-[11px] text-[#F4F7F2]/70 font-medium">
                  BIG NUMBER · ความเหลื่อมล้ำขั้วราคา
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#A3E635] mt-1">
                  {bigNumbers.disparity} <span className="text-sm font-normal">เท่า</span>
                </div>
                <div className="text-[11px] text-[#F4F7F2]/65 mt-0.5">
                  สัดส่วนราคาสูงสุด เทียบ ต่ำสุด
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* 2.4 INTERACTIVE CHART VIEWPORT (4 Tabs)                        */}
            {/* ============================================================== */}

            {/* TAB 1: PLOTMAP & DECK.GL HEXAGON / GRID / SCATTER LAYER */}
            {dashTab === 'plotmap' && (
              <div className="bg-[#183D2B]/70 rounded-2xl p-4 sm:p-6 border border-[#16834A]/50 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      DECK.GL SPATIAL AGGREGATION & GEOSPATIAL PLOTMAP
                    </span>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      แผนที่วิเคราะห์ความหนาแน่นและระดับราคาเชิงพิกัด (Hexagon / Grid / Scatter Plotmap)
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Layer Type Switcher */}
                    <div className="flex bg-[#10231D] p-1 rounded-xl border border-[#16834A]/40 text-xs font-bold">
                      {[
                        { id: 'hexagon', label: '⬢ Hexagon (รังผึ้ง)' },
                        { id: 'grid', label: '⊞ Grid (ตารางกริด)' },
                        { id: 'scatter_map', label: '• Scatterplot (จุดพิกัด)' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPlotMode(m.id)}
                          className={`px-2.5 py-1 rounded-lg transition-all ${
                            plotMode === m.id
                              ? 'bg-[#65A30D] text-[#F4F7F2]'
                              : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {/* Metric Color Selector */}
                    <select
                      value={colorMetric}
                      onChange={(e) => setColorMetric(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-[#10231D] border border-[#16834A]/50 text-xs font-bold text-[#A3E635] focus:outline-none"
                    >
                      <option value="evaprice">ไล่สีตาม: ราคาประเมิน (บาท/ตร.ว.)</option>
                      <option value="wqs_score">ไล่สีตาม: คะแนนคุณภาพทำเล (WQS)</option>
                      <option value="zoning_far">ไล่สีตาม: สัดส่วนอาคารผังเมือง (FAR)</option>
                    </select>
                  </div>
                </div>

                {/* SVG Spatial Plotmap Canvas */}
                <div className="relative bg-[#0b1914] rounded-2xl border border-[#16834A]/40 p-3 overflow-hidden">
                  <svg
                    viewBox={`0 0 ${spatialPlotData.W} ${spatialPlotData.H}`}
                    className="w-full h-[300px] sm:h-[360px]"
                  >
                    {/* Subtle Coordinate Grid Lines */}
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

                    {/* Mode 1: deck.gl Hexagon Layer */}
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
                            fillOpacity={0.78}
                            stroke="#10231D"
                            strokeWidth="1.5"
                          />
                          <text
                            x={b.cx}
                            y={b.cy + 3}
                            textAnchor="middle"
                            fill="#10231D"
                            fontSize="8.5"
                            fontWeight="800"
                          >
                            {b.count}
                          </text>
                        </g>
                      ))}

                    {/* Mode 2: deck.gl Grid Layer */}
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
                            rx="4"
                            fill={b.color}
                            fillOpacity={0.82}
                            stroke="#10231D"
                            strokeWidth="1.5"
                          />
                          <text
                            x={b.cx}
                            y={b.cy + 3}
                            textAnchor="middle"
                            fill="#10231D"
                            fontSize="9"
                            fontWeight="800"
                          >
                            {b.count}
                          </text>
                        </g>
                      ))}

                    {/* Mode 3: Scatterplot Coordinate Map */}
                    {plotMode === 'scatter_map' &&
                      spatialPlotData.projectedPoints.map((pt) => (
                        <circle
                          key={pt.key}
                          cx={pt.x}
                          cy={pt.y}
                          r={5.5}
                          fill={pt.color}
                          fillOpacity={0.88}
                          stroke="#10231D"
                          strokeWidth="1.2"
                          className="cursor-pointer hover:r-8"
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

                    {/* Axis Labels */}
                    <text x={14} y={20} fill="#A3E635" fontSize="10" fontWeight="700">
                      ▲ ทิศเหนือ (Latitude N: 13.70° – 13.90°)
                    </text>
                    <text
                      x={spatialPlotData.W - 14}
                      y={spatialPlotData.H - 10}
                      textAnchor="end"
                      fill="#A3E635"
                      fontSize="10"
                      fontWeight="700"
                    >
                      ทิศตะวันออก (Longitude E: 100.38° – 100.90°) ►
                    </text>
                  </svg>

                  {/* Hover Tooltip Overlay */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#183D2B] text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-[#F4F7F2]/70 font-semibold">ระดับเฉดสี:</span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-3 h-3 rounded-sm bg-[#10b981] inline-block" /> ต่ำ (Rural)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-3 h-3 rounded-sm bg-[#A3E635] inline-block" /> ปานกลาง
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
                          📍 เขต{hoveredCell.district} ({hoveredCell.count} จุดตัวอย่าง) · ราคาเฉลี่ย ฿
                          {hoveredCell.avgPrice.toLocaleString()}/ตร.ว. · WQS {hoveredCell.avgWqs} · FAR{' '}
                          {hoveredCell.avgFar}
                        </span>
                      ) : (
                        <span className="text-[#F4F7F2]/60">
                          💡 เลื่อนเมาส์ชี้ที่บล็อก Hexagon / Grid เพื่อดูค่าสถิติรายพิกัด
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BUBBLE CHART (50 Districts Macro Volume vs Price vs Price Range) */}
            {dashTab === 'bubble' && (
              <div className="bg-[#183D2B]/70 rounded-2xl p-4 sm:p-6 border border-[#16834A]/50 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      MULTIVARIATE BUBBLE CHART · BANGKOK URBAN CONTINUUM
                    </span>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      กราฟฟองสบู่เปรียบเทียบปริมาณแปลงที่ดิน (Volume) vs ราคาเฉลี่ย (Price) vs ช่วงราคา (Bubble Size)
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2.5 py-1 rounded-lg bg-[#ef4444]/20 text-red-300 border border-[#ef4444]">
                      ● Tier 1: CBD เมืองชั้นใน
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#3b82f6]/20 text-blue-300 border border-[#3b82f6]">
                      ● Tier 2: Transit Hub
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#f59e0b]/20 text-amber-300 border border-[#f59e0b]">
                      ● Tier 3: Suburban
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#10b981]/20 text-emerald-300 border border-[#10b981]">
                      ● Tier 4: Rural เกษตรกรรม
                    </span>
                  </div>
                </div>

                <div className="bg-[#0b1914] rounded-2xl border border-[#16834A]/40 p-3">
                  <svg viewBox="0 0 760 350" className="w-full h-[300px] sm:h-[340px]">
                    {/* Grid & Axes */}
                    {[60, 130, 200, 270].map((yPos) => (
                      <line
                        key={yPos}
                        x1={65}
                        y1={yPos}
                        x2={730}
                        y2={yPos}
                        stroke="#183D2B"
                        strokeDasharray="4,4"
                      />
                    ))}
                    <line x1={65} y1={25} x2={65} y2={305} stroke="#16834A" strokeWidth="1.5" />
                    <line x1={65} y1={305} x2={735} y2={305} stroke="#16834A" strokeWidth="1.5" />

                    {/* Y-Axis Log Scale Labels */}
                    {[
                      { y: 290, label: '฿5,000' },
                      { y: 225, label: '฿25,000' },
                      { y: 155, label: '฿75,000' },
                      { y: 85, label: '฿200,000' },
                      { y: 35, label: '฿350,000+' },
                    ].map((yl) => (
                      <text
                        key={yl.label}
                        x={58}
                        y={yl.y}
                        textAnchor="end"
                        fill="#F4F7F2"
                        fontSize="10"
                      >
                        {yl.label}
                      </text>
                    ))}

                    {/* X-Axis Parcel Volume Labels */}
                    {[
                      { x: 90, label: '10,000 แปลง' },
                      { x: 245, label: '40,000 แปลง' },
                      { x: 420, label: '75,000 แปลง' },
                      { x: 585, label: '105,000 แปลง' },
                      { x: 705, label: '130,000 แปลง' },
                    ].map((xl) => (
                      <text
                        key={xl.label}
                        x={xl.x}
                        y={325}
                        textAnchor="middle"
                        fill="#F4F7F2"
                        fontSize="10"
                      >
                        {xl.label}
                      </text>
                    ))}

                    {/* Bubbles */}
                    {MACRO_BUBBLE_DISTRICTS.map((d) => {
                      const x = 75 + (d.parcels / 130000) * 635;
                      const logMin = Math.log(5000);
                      const logMax = Math.log(360000);
                      const logVal = Math.log(Math.max(5000, d.meanPrice));
                      const y = 295 - ((logVal - logMin) / (logMax - logMin)) * 255;
                      const r = 8 + Math.sqrt(d.maxPrice / 1000000) * 18;
                      const isRep4 = ['บางรัก', 'จตุจักร', 'บางแค', 'หนองจอก'].includes(d.district);

                      return (
                        <g key={d.district} className="cursor-pointer group">
                          <circle
                            cx={x}
                            cy={y}
                            r={r}
                            fill={d.color}
                            fillOpacity={isRep4 ? 0.85 : 0.45}
                            stroke={isRep4 ? '#A3E635' : '#F4F7F2'}
                            strokeWidth={isRep4 ? '2.5' : '1'}
                          />
                          <text
                            x={x}
                            y={y - r - 4}
                            textAnchor="middle"
                            fill={isRep4 ? '#A3E635' : '#F4F7F2'}
                            fontSize={isRep4 ? '11' : '9.5'}
                            fontWeight={isRep4 ? '800' : '500'}
                          >
                            {isRep4 ? `★ ${d.district}` : d.district}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="text-xs text-[#F4F7F2]/80 pt-2 border-t border-[#183D2B] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      💡 <strong className="text-[#A3E635]">ข้อค้นพบสำคัญ (Inverse Volume-Price Law):</strong>{' '}
                      เขตเมืองชั้นใน (บางรัก/ปทุมวัน) มีจำนวนแปลงที่ดินน้อยแต่ราคาต่อตารางวาสูงลิ่ว ขณะที่เขตชานเมือง (หนองจอก/บางแค) มีจำนวนแปลงมากกว่า 90,000–124,000 แปลง แต่ราคาเฉลี่ยอยู่ในระดับต่ำ
                    </span>
                    <span className="text-[#A3E635] font-bold">★ = 4 เขตตัวแทนหลักของระบบ @TidinAI</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SCATTERPLOT & DISTANCE-DECAY CURVE */}
            {dashTab === 'scatter' && (
              <div className="bg-[#183D2B]/70 rounded-2xl p-4 sm:p-6 border border-[#16834A]/50 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      BIVARIATE SCATTERPLOT & MONOCENTRIC DISTANCE-DECAY
                    </span>
                    <h3 className="text-lg font-extrabold text-[#F4F7F2]">
                      กราฟสหสัมพันธ์การลดทอนราคาตามระยะทาง (Distance-Decay Scatterplot & Regression Line)
                    </h3>
                  </div>

                  <div className="flex bg-[#10231D] p-1 rounded-xl border border-[#16834A]/40 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setScatterXAxis('dist_bts_m')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        scatterXAxis === 'dist_bts_m'
                          ? 'bg-[#65A30D] text-[#F4F7F2]'
                          : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                      }`}
                    >
                      🚆 ระยะห่าง BTS/MRT vs ราคา (r = -0.82)
                    </button>
                    <button
                      type="button"
                      onClick={() => setScatterXAxis('dist_road_m')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        scatterXAxis === 'dist_road_m'
                          ? 'bg-[#65A30D] text-[#F4F7F2]'
                          : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                      }`}
                    >
                      🛣️ ระยะห่างถนนสายหลัก vs ราคา (r = -0.51)
                    </button>
                  </div>
                </div>

                <div className="bg-[#0b1914] rounded-2xl border border-[#16834A]/40 p-3">
                  <svg viewBox="0 0 760 340" className="w-full h-[290px] sm:h-[330px]">
                    <line x1={65} y1={25} x2={65} y2={295} stroke="#16834A" strokeWidth="1.5" />
                    <line x1={65} y1={295} x2={730} y2={295} stroke="#16834A" strokeWidth="1.5" />

                    {/* Trendline (Negative Distance-Decay Slope) */}
                    <line
                      x1={80}
                      y1={55}
                      x2={710}
                      y2={275}
                      stroke="#A3E635"
                      strokeWidth="2.5"
                      strokeDasharray="8,6"
                    />
                    <text x={560} y={210} fill="#A3E635" fontSize="11" fontWeight="700">
                      📉 Linear Trendline ({scatterXAxis === 'dist_bts_m' ? 'r = -0.82' : 'r = -0.51'})
                    </text>

                    {/* Scatter Points */}
                    {(filteredSamples.length > 0 ? filteredSamples : rawSamples).map((pt, i) => {
                      const maxDist = scatterXAxis === 'dist_bts_m' ? 14500 : 800;
                      const xVal = Math.min(maxDist, pt[scatterXAxis] || 500);
                      const x = 75 + (xVal / maxDist) * 640;
                      const y = 285 - ((pt.log_evaprice - 7.5) / 6.2) * 245;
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
                          cy={Math.max(30, Math.min(285, y))}
                          r={4.5}
                          fill={distColors[pt.district] || '#A3E635'}
                          fillOpacity={0.82}
                          stroke="#10231D"
                          strokeWidth="1"
                        />
                      );
                    })}

                    <text x={20} y={20} fill="#A3E635" fontSize="10" fontWeight="700">
                      แกน Y: ln(ราคาประเมิน บาท/ตร.ว.)
                    </text>
                    <text x={400} y={325} textAnchor="middle" fill="#A3E635" fontSize="10" fontWeight="700">
                      แกน X: {scatterXAxis === 'dist_bts_m' ? 'ระยะห่างสถานีรถไฟฟ้า BTS/MRT (0 – 14,500 เมตร)' : 'ระยะห่างถนนสายหลัก (0 – 800 เมตร)'}
                    </text>
                  </svg>
                </div>
              </div>
            )}

            {/* TAB 4: TARGET SKEWNESS & PERCENTILE LADDER */}
            {dashTab === 'ladder' && (
              <div className="bg-[#183D2B]/70 rounded-2xl p-4 sm:p-6 border border-[#16834A]/50 space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Raw vs Log Skewness Diagnostic */}
                  <div className="bg-[#10231D] rounded-2xl p-4 border border-[#16834A]/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#A3E635]">
                        🎯 การลดความเบ้ของราคา (Target Log-Transformation)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#183D2B] text-[#A3E635] text-[10px] font-bold">
                        ลดความเบ้ 99.1%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-[#183D2B] border border-red-500/40">
                        <div className="text-red-400 font-bold">ราคาดิบ (Raw EVAPRICE)</div>
                        <div className="text-xl font-extrabold text-[#F4F7F2] mt-1">Skewness +5.29</div>
                        <div className="text-[11px] text-[#F4F7F2]/70 mt-0.5">
                          เบ้ขวาจัดจากที่ดิน CBD หลักแสน-ล้านบาท
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#183D2B] border border-[#A3E635]/60">
                        <div className="text-[#A3E635] font-bold">หลังแปลง ln(EVAPRICE)</div>
                        <div className="text-xl font-extrabold text-[#A3E635] mt-1">Skewness +0.050</div>
                        <div className="text-[11px] text-[#F4F7F2]/70 mt-0.5">
                          สมมาตรใกล้เคียง Normal Distribution
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[#F4F7F2]/80 leading-relaxed">
                      การแปลงตัวแปรเป้าหมายด้วยฟังก์ชันลอการิทึมธรรมชาติ <code className="text-[#A3E635]">y = ln(EVAPRICE)</code> ช่วยป้องกันไม่ให้แปลงที่ดินราคาสูงผิดปกติ (Extreme Outliers ในสีลม/สาทร) ดึงสมการของโมเดลให้คลาดเคลื่อน
                    </p>
                  </div>

                  {/* Right: Percentile Price Milestones across 4 Tiers */}
                  <div className="bg-[#10231D] rounded-2xl p-4 border border-[#16834A]/40 space-y-3">
                    <div className="text-xs font-extrabold text-[#A3E635]">
                      🧗‍♂️ ขั้นบันไดราคาตามเปอร์เซ็นไทล์ (Percentile Price Ladder: บาท/ตร.ว.)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#183D2B] text-[#A3E635]">
                          <tr>
                            <th className="py-2 px-2.5 rounded-l-lg">เขตตัวแทน</th>
                            <th className="py-2 px-2 text-right">P25 (เริ่มย่าน)</th>
                            <th className="py-2 px-2 text-right">P50 (มัธยฐาน)</th>
                            <th className="py-2 px-2 text-right">P75 (ทำเลเด่น)</th>
                            <th className="py-2 px-2.5 text-right rounded-r-lg">สูงสุด (Max)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#183D2B]">
                          <tr>
                            <td className="py-2 px-2.5 font-bold text-red-400">1. บางรัก (CBD)</td>
                            <td className="py-2 px-2 text-right">฿160,000</td>
                            <td className="py-2 px-2 text-right font-bold text-[#A3E635]">฿220,000</td>
                            <td className="py-2 px-2 text-right">฿350,000</td>
                            <td className="py-2 px-2.5 text-right font-bold">฿1,000,000</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 font-bold text-blue-400">2. จตุจักร (Hub)</td>
                            <td className="py-2 px-2 text-right">฿45,000</td>
                            <td className="py-2 px-2 text-right font-bold text-[#A3E635]">฿65,000</td>
                            <td className="py-2 px-2 text-right">฿90,000</td>
                            <td className="py-2 px-2.5 text-right font-bold">฿350,000</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 font-bold text-amber-400">3. บางแค (Suburban)</td>
                            <td className="py-2 px-2 text-right">฿20,000</td>
                            <td className="py-2 px-2 text-right font-bold text-[#A3E635]">฿25,000</td>
                            <td className="py-2 px-2 text-right">฿32,000</td>
                            <td className="py-2 px-2.5 text-right font-bold">฿200,000</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 font-bold text-emerald-400">4. หนองจอก (Rural)</td>
                            <td className="py-2 px-2 text-right">฿2,600</td>
                            <td className="py-2 px-2 text-right font-bold text-[#A3E635]">฿5,500</td>
                            <td className="py-2 px-2 text-right">฿9,000</td>
                            <td className="py-2 px-2.5 text-right font-bold">฿35,000</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. DISTRICT MARKET DASHBOARD (การ์ดสรุป 4 เขตตัวแทน คลิกบินไปแผนที่ได้) */}
      {/* ==================================================================== */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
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
          <button
            onClick={() => onEnterMap('citizen')}
            className="px-4 py-2.5 rounded-xl bg-[#10231D] hover:bg-[#183D2B] text-[#A3E635] text-xs sm:text-sm font-bold flex items-center gap-2 self-start md:self-auto shadow"
          >
            <i className="fa-solid fa-map"></i>
            <span>เปิดแผนที่ขนาดใหญ่ทั้งหมด</span>
          </button>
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
      {/* 4. TWO TARGET ROLES & CAPABILITIES                                   */}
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Role 1: Citizen */}
            <div className="bg-[#10231D] rounded-2xl p-6 sm:p-8 border border-[#16834A] flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#16834A]/30 text-[#A3E635] text-xs font-bold border border-[#16834A]">
                    กลุ่มที่ 1 · ใช้งานฟรีไม่ต้องล็อกอิน (Guest Access)
                  </span>
                  <i className="fa-solid fa-users text-2xl text-[#16834A]"></i>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#F4F7F2]">
                  👤 สำหรับบุคคลธรรมดา / ประชาชนทั่วไป
                </h3>
                <p className="text-xs sm:text-sm text-[#F4F7F2]/80 leading-relaxed">
                  เหมาะสำหรับผู้ซื้อ-ผู้ขายที่ดิน และประชาชนทั่วไปที่ต้องการตรวจสอบราคากลางเบื้องต้นอย่างรวดเร็วโดยไม่ต้องมีเอกสารสิทธิ์โฉนดที่ดินในมือ
                </p>

                <ul className="space-y-2.5 text-xs sm:text-sm pt-2">
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-map-pin text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>Interactive Pin & Predict:</strong> คลิกปักหมุดจุดใดก็ได้บนแผนที่เพื่อดูราคาประเมินต่อตารางวา (ทั้งฐานปี 2562 และราคาปรับปรุงปี 2569) พร้อมตีกรอบ 1 ตร.ว. ทันที
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-draw-polygon text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>วาดกรอบที่ดินคำนวณ ไร่-งาน-ตารางวา:</strong> ตีเส้นขอบเขตแปลงที่ดินบนภาพถ่ายดาวเทียม คำนวณเนื้อที่ไทยและมูลค่ารวมทั้งแปลงอัตโนมัติ
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-calculator text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>คำนวณค่าโอนและภาษีที่ดิน:</strong> ประมาณการค่าธรรมเนียมการโอน 2%, อากรแสตมป์ และภาษีที่ดินรายปีตามประเภทการใช้ประโยชน์
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-magnifying-glass-location text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>ค้นหาด้วยเลขที่ดิน / ระวาง:</strong> รองรับการค้นหาแปลงที่ดินจากเลขที่ดิน (LAND_NO) หรือรหัสระวาง UTM
                    </span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onEnterMap('citizen')}
                className="mt-6 w-full py-3.5 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <span>เข้าใช้งานโหมดประชาชนทั่วไปทันที (ไม่ต้อง Login)</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>

            {/* Role 2: Investor */}
            <div className="bg-[#10231D] rounded-2xl p-6 sm:p-8 border-2 border-[#A3E635]/70 flex flex-col justify-between relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#65A30D]/40 text-[#A3E635] text-xs font-bold border border-[#A3E635]/60">
                    กลุ่มที่ 2 · ยืนยันตัวตนสำหรับธุรกิจ (Investor Pro Auth)
                  </span>
                  <i className="fa-solid fa-briefcase text-2xl text-[#A3E635]"></i>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#F4F7F2]">
                  💼 สำหรับกลุ่มนายทุน / นักลงทุนและธุรกิจอสังหาฯ
                </h3>
                <p className="text-xs sm:text-sm text-[#F4F7F2]/80 leading-relaxed">
                  เครื่องมือตัดสินใจเชิงกลยุทธ์สำหรับนักลงทุน นายหน้า และผู้พัฒนาโครงการ เพื่อค้นหาทำเลศักยภาพสูง เปรียบเทียบความคุ้มค่า และจำลองมูลค่าในอนาคต
                </p>

                <ul className="space-y-2.5 text-xs sm:text-sm pt-2">
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-scale-balanced text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>Multi-Pin Location Comparator:</strong> ปักหมุดเปรียบเทียบทำเล 2–3 จุดแบบเคียงข้างกัน พร้อมกราฟ Radar 5 มิติและคำแนะนำฟันธง
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-filter-circle-dollar text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>Smart Undervalued Screener:</strong> คัดกรองแปลงที่ดินที่ราคาประเมินยังต่ำกว่าศักยภาพทำเลจริง ตามงบประมาณ ระยะรถไฟฟ้า และค่า FAR
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-wand-magic-sparkles text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>Future Price (1–10 ปี) & What-If Simulator:</strong> พยากรณ์แนวโน้มราคาที่ดินล่วงหน้า 10 ปี และจำลองราคาใหม่หากมีสถานีรถไฟฟ้าตัดผ่านหรือปรับผังเมือง FAR
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="fa-solid fa-bookmark text-[#A3E635] mt-1"></i>
                    <span>
                      <strong>Explainable AI & Investment Watchlist:</strong> วิเคราะห์น้ำหนักปัจจัยบวก-ลบต่อราคา และบันทึกแปลงเป้าหมายเก็บไว้ในบัญชีผู้ใช้บน Cloud Database
                    </span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onEnterMap('investor')}
                className="mt-6 w-full py-3.5 rounded-xl bg-[#A3E635] hover:bg-[#65A30D] text-[#10231D] hover:text-[#F4F7F2] font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <span>เข้าสู่โหมดนักลงทุนและธุรกิจ (Investor Pro)</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 5. AI FEATURE WEIGHTS & HOW IT WORKS                                 */}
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
