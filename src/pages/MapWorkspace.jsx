import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api';

// กราฟ Radar 5 มิติด้วย SVG สำหรับเปรียบเทียบทำเลในโหมดนักลงทุน
function RadarChartSVG({ items }) {
  if (!items || items.length === 0) return null;
  const axes = [
    'ระบบราง (Transit)',
    'ถนนหลัก (Road)',
    'ศักยภาพผังเมือง (FAR)',
    'เกรดทำเลรวม (WQS)',
    'ความคุ้มค่าลงทุน (Value)',
  ];
  const colors = ['#A3E635', '#38bdf8', '#f59e0b'];
  const cx = 130;
  const cy = 115;
  const radius = 78;

  const getPoint = (axisIdx, valuePct) => {
    const angle = (Math.PI * 2 * axisIdx) / axes.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, valuePct)) / 100) * radius;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  return (
    <div className="bg-[#10231D] rounded-xl p-3 border border-[#16834A]/50 flex flex-col items-center">
      <div className="text-[11px] font-bold text-[#A3E635] mb-1">
        กราฟเรดาร์เปรียบเทียบศักยภาพ 5 มิติ (0–100 คะแนน)
      </div>
      <svg width="260" height="225" className="overflow-visible">
        {[25, 50, 75, 100].map((lvl) => {
          const pts = axes.map((_, i) => getPoint(i, lvl).join(',')).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="#183D2B"
              strokeWidth="1"
            />
          );
        })}
        {axes.map((label, i) => {
          const [x, y] = getPoint(i, 100);
          const [lx, ly] = getPoint(i, 122);
          return (
            <g key={label}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="#16834A" strokeOpacity="0.4" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#F4F7F2"
                fontSize="9"
              >
                {label.split(' ')[0]}
              </text>
            </g>
          );
        })}
        {items.map((item, idx) => {
          const color = colors[idx % colors.length];
          const pts = axes
            .map((ax, i) => getPoint(i, item.radar_metrics?.[ax] || 50).join(','))
            .join(' ');
          return (
            <g key={item.label}>
              <polygon
                points={pts}
                fill={color}
                fillOpacity="0.18"
                stroke={color}
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-3 justify-center text-[11px] mt-1">
        {items.map((it, idx) => (
          <div key={it.label} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: colors[idx % colors.length] }}
            />
            <span className="text-[#F4F7F2] font-medium">
              {it.label} ({it.district})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ฟังก์ชันคำนวณระยะทางระหว่าง 2 พิกัด (Haversine เมตร)
function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// สร้างพิกัดรูปหลายเหลี่ยม 32 มุมแทนวงกลม เพื่อส่งคำนวณพื้นที่ ไร่-งาน-ตารางวา
function circleToPolygonCoords(centerLat, centerLon, radiusMeters, numPoints = 32) {
  const coords = [];
  const dLat = radiusMeters / 111320;
  const dLon = radiusMeters / (111320 * Math.cos((centerLat * Math.PI) / 180));
  for (let i = 0; i < numPoints; i++) {
    const angle = (2 * Math.PI * i) / numPoints;
    coords.push([centerLat + dLat * Math.sin(angle), centerLon + dLon * Math.cos(angle)]);
  }
  return coords;
}

export default function MapWorkspace({
  role,
  onSelectRole,
  user,
  onOpenAuth,
  initialCenter,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const pinMarkerRef = useRef(null);
  const pinBoxLayerGroupRef = useRef(null);
  const snapLineLayerGroupRef = useRef(null);
  const drawLayerGroupRef = useRef(null);
  const previewShapeRef = useRef(null);
  const boundaryLayerGroupRef = useRef(null);
  const zoningLayerGroupRef = useRef(null);
  const compareMarkersRef = useRef([]);
  const btsLayerGroupRef = useRef(null);
  const parcelLayerGroupRef = useRef(null);
  const boundariesGeoJsonRef = useRef(null);
  const zoningGeoJsonRef = useRef(null);

  // Layout & Collapsible Panels State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState(false);
  const [isZoningFilterOpen, setIsZoningFilterOpen] = useState(false);

  // Map Tools & Layers State
  // Tools: 'pin' | 'ruler' | 'polygon' | 'rectangle' | 'circle' | 'compare'
  const [mapTool, setMapTool] = useState('pin');
  const [showDrawPalette, setShowDrawPalette] = useState(true);
  const [baseLayer, setBaseLayer] = useState('google_hybrid'); // 'google_hybrid' | 'google_streets'
  const [showBtsLayer, setShowBtsLayer] = useState(true);
  const [showParcelsLayer, setShowParcelsLayer] = useState(false);
  const [showBoundaryLayer, setShowBoundaryLayer] = useState(true);
  const [showZoningLayer, setShowZoningLayer] = useState(false);
  const [zoningCategoryFilter, setZoningCategoryFilter] = useState('all');
  const [cursorCoords, setCursorCoords] = useState({ lat: 13.7262, lon: 100.5238 });
  const [currentZoom, setCurrentZoom] = useState(14);

  // Search & District Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('ทั้งหมด');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Valuation & Drawing State
  const [loadingVal, setLoadingVal] = useState(false);
  const [valuationData, setValuationData] = useState(null);
  const [drawPoints, setDrawPoints] = useState([]);
  const [polygonAreaInfo, setPolygonAreaInfo] = useState(null);
  const [rulerDistanceM, setRulerDistanceM] = useState(0);

  // Custom Area Input (เริ่มต้นที่ 0 ไร่ 0 งาน 1 ตารางวา = 2x2 เมตร ตามความต้องการของผู้ใช้)
  const [raiInput, setRaiInput] = useState(0);
  const [nganInput, setNganInput] = useState(0);
  const [sqwahInput, setSqwahInput] = useState(1);
  const [priceBaseYear, setPriceBaseYear] = useState('2569');
  const [showInflationDetails, setShowInflationDetails] = useState(false);

  // Sidebar Main Category Selector ('valuation' | 'calculator' | 'investor')
  const [sidebarSection, setSidebarSection] = useState('valuation');

  // Investor Pro Tabs & Tools State
  const [investorTab, setInvestorTab] = useState('insights');
  const [whatIfParams, setWhatIfParams] = useState({
    new_dist_bts_m: 350,
    new_dist_road_m: 100,
    new_zoning_far: 6.0,
    years_ahead: 5,
  });
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [comparePins, setComparePins] = useState([]);
  const [compareResult, setCompareResult] = useState(null);
  const [compareSubTab, setCompareSubTab] = useState('all'); // 'all' | 'radar' | 'table'

  // Screener & Watchlist State
  const [screenerFilter, setScreenerFilter] = useState({
    district: 'ทั้งหมด',
    max_price_sqwah: 100000,
    max_dist_bts_m: 1500,
    min_far: 2.5,
  });
  const [screenerItems, setScreenerItems] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Synced Refs for Leaflet Event Handlers
  const mapToolRef = useRef(mapTool);
  mapToolRef.current = mapTool;
  const drawPointsRef = useRef(drawPoints);
  drawPointsRef.current = drawPoints;
  const selectedDistrictRef = useRef(selectedDistrict);
  selectedDistrictRef.current = selectedDistrict;
  const comparePinsRef = useRef(comparePins);
  comparePinsRef.current = comparePins;

  const totalCustomSqwah = Math.max(
    1,
    Number(raiInput || 0) * 400 + Number(nganInput || 0) * 100 + Number(sqwahInput || 0)
  );

  // ฟังก์ชันจัดตำแหน่งหมุดให้อยู่กึ่งกลางหน้าจอแผนที่เสมอ (แก้ปัญหาหมุดไปอยู่มุมขวาบน)
  const centerMapOnPoint = (lat, lon, targetZoom = null) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.invalidateSize({ animate: false });
    const z = targetZoom !== null ? targetZoom : map.getZoom();
    map.setView([lat, lon], z, { animate: true, duration: 0.5 });
  };

  // แจ้งเตือนด้วย SweetAlert2 เมื่อคลิกออกนอกเขต 4 เขตตัวแทน หรือคลิกผิดเขตที่ Filter ไว้
  const showOutOfBoundsAlert = (res) => {
    const Swal = window.Swal;
    if (!Swal) {
      alert(res.message || 'อยู่นอกเขตพื้นที่ให้บริการ');
      return;
    }

    if (
      res.reason === 'polygon_intersects_road' ||
      res.reason === 'polygon_intersects_water' ||
      res.reason === 'polygon_intersects_restricted_zone'
    ) {
      const obsLabel =
        res.reason === 'polygon_intersects_road'
          ? 'แนวผิวจราจรถนนสาธารณะ'
          : res.reason === 'polygon_intersects_water'
          ? 'แนวลำคลอง / แหล่งน้ำสาธารณะ'
          : 'พื้นที่ราชการ / สาธารณูปโภค (โซน ส. · FAR = 0)';

      Swal.fire({
        icon: 'warning',
        title: 'พื้นที่ที่วาดไม่สามารถประเมินราคาได้',
        html: `
          <div style="font-size:13.5px;color:#F4F7F2;line-height:1.65;text-align:left;">
            <div style="margin-bottom:6px;">
              <strong>สิ่งที่ตรวจพบ:</strong> <span style="color:#fbbf24;">${res.obstacle_name || obsLabel}</span>
            </div>
            <div style="margin-bottom:8px;">
              <strong>สาเหตุ:</strong> ${res.message || `กรอบที่วาดพาดทับ${obsLabel} จึงไม่สามารถประเมินราคาได้`}
            </div>
            <div style="padding:8px 10px;border-radius:10px;background:#183D2B;border:1px solid #A3E635;color:#A3E635;font-weight:600;">
              กรุณาวาดกรอบแปลงที่ดินใหม่เฉพาะบริเวณพื้นดินเอกชนที่ไม่พาดทับถนน คลอง หรือเขตราชการ
            </div>
          </div>
        `,
        background: '#10231D',
        color: '#F4F7F2',
        confirmButtonColor: '#65A30D',
        confirmButtonText: 'รับทราบและวาดใหม่',
      });
      return;
    }

    if (res.reason === 'restricted_government_zone') {
      Swal.fire({
        icon: 'warning',
        title: 'พื้นที่ราชการ / สาธารณูปโภค (ห้ามซื้อ-ขาย)!',
        html: `
          <div style="font-size:14px;color:#F4F7F2;line-height:1.65;text-align:left;">
            ตำแหน่งที่คุณคลิกอยู่ใน <strong style="color:#60a5fa;">"${res.restricted_zone_name || 'สถาบันราชการ/สาธารณูปโภค'} (โซน ${res.restricted_zone_code || 'ส.'}, FAR = 0)"</strong><br/>
            ซึ่งตามข้อกำหนดผังเมืองรวม กทม. เป็นที่ดินของรัฐ/สาธารณูปโภค/เขตทหาร ไม่สามารถซื้อ-ขายหรือประเมินราคาเอกชนได้<br/><br/>
            <span style="color:#A3E635;font-weight:600;">💡 กรุณาคลิกเลือกแปลงที่ดินเอกชนที่อยู่พ้นกรอบสีน้ำเงินออกไปด้านนอก</span>
          </div>
        `,
        background: '#10231D',
        color: '#F4F7F2',
        showCancelButton: true,
        confirmButtonColor: '#65A30D',
        cancelButtonColor: '#183D2B',
        confirmButtonText: '🎨 เปิดสีผังเมืองเพื่อดูขอบเขตชัดเจน',
        cancelButtonText: 'รับทราบ',
      }).then((result) => {
        if (result.isConfirmed) {
          handleToggleZoning(true);
        }
      });
      return;
    }

    if (res.reason === 'wrong_filtered_district') {
      Swal.fire({
        icon: 'warning',
        title: 'คลิกออกนอกเขตที่กรองไว้!',
        html: `
          <div style="font-size:14px;color:#F4F7F2;line-height:1.6;">
            ขณะนี้คุณเลือกตัวกรองเฉพาะ <strong style="color:#A3E635;">"เขต${res.active_filter}"</strong><br/>
            แต่ตำแหน่งที่คุณคลิกอยู่ใน <strong style="color:#38bdf8;">"${res.detected_district}"</strong>
          </div>
        `,
        background: '#10231D',
        color: '#F4F7F2',
        showCancelButton: true,
        confirmButtonColor: '#65A30D',
        cancelButtonColor: '#183D2B',
        confirmButtonText: `สลับไป${res.detected_district}และประเมินต่อ`,
        cancelButtonText: 'อยู่ในเขตเดิม',
      }).then((result) => {
        if (result.isConfirmed && res.nearest_valid_district) {
          setSelectedDistrict(res.nearest_valid_district);
          selectedDistrictRef.current = res.nearest_valid_district;
          renderDistrictBoundaries(boundariesGeoJsonRef.current, res.nearest_valid_district);
          if (res.nearest_center) {
            centerMapOnPoint(
              res.nearest_center.lat,
              res.nearest_center.lon,
              res.nearest_center.zoom || 14
            );
          }
        }
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'อยู่นอกเขตพื้นที่ให้บริการ!',
        html: `
          <div style="font-size:14px;color:#F4F7F2;line-height:1.6;">
            ตำแหน่งที่คุณคลิกอยู่ใน <strong style="color:#f87171;">"${res.detected_district || 'นอกเขตพื้นที่ศึกษา'}"</strong><br/>
            ซึ่งอยู่นอกเส้นปะขอบเขตของ <strong>4 เขตตัวแทน</strong> ได้แก่:<br/>
            <span style="color:#A3E635;font-weight:700;">• เขตบางรัก &nbsp;• เขตจตุจักร &nbsp;• เขตบางแค &nbsp;• เขตหนองจอก</span>
          </div>
        `,
        background: '#10231D',
        color: '#F4F7F2',
        showCancelButton: true,
        confirmButtonColor: '#65A30D',
        cancelButtonColor: '#183D2B',
        confirmButtonText: `📍 บินไปยังเขต${res.nearest_valid_district || 'จตุจักร'} (ใกล้ที่สุด)`,
        cancelButtonText: 'รับทราบ',
      }).then((result) => {
        if (result.isConfirmed && res.nearest_center) {
          centerMapOnPoint(
            res.nearest_center.lat,
            res.nearest_center.lon,
            res.nearest_center.zoom || 14
          );
          handlePinValuation(res.nearest_center.lat, res.nearest_center.lon, null, 'ทั้งหมด', false);
        }
      });
    }
  };

  // 1. Initialize Leaflet Map (ใช้ SVG Renderer เพื่อให้เส้นปะขอบเขตคมชัดทุกซูมและไม่เกิดบั๊กจอดำ)
  useEffect(() => {
    const L = window.L;
    if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

    const startLat = initialCenter?.lat || 13.7262;
    const startLon = initialCenter?.lon || 100.5238;
    const startZoom = initialCenter?.zoom || 14;

    const map = L.map(mapContainerRef.current, {
      center: [startLat, startLon],
      zoom: startZoom,
      minZoom: 10,
      maxZoom: 22,
      preferCanvas: false,
      zoomControl: false,
      worldCopyJump: false,
    });

    // Default Tile Layer: Google Satellite Hybrid ภาษาไทย (มีชื่อถนน ซอย สถานที่ โหลดเร็ว ซูมลึกถึงระดับ 22)
    const googleHybrid = L.tileLayer(
      'https://mt{s}.google.com/vt/lyrs=y&hl=th&x={x}&y={y}&z={z}',
      {
        subdomains: ['0', '1', '2', '3'],
        maxNativeZoom: 20,
        maxZoom: 22,
        keepBuffer: 6,
        attribution: 'Google Satellite Hybrid (TH) · @TidinAI GIS',
      }
    ).addTo(map);
    tileLayerRef.current = googleHybrid;

    // Layer Groups (Ordered from bottom to top)
    zoningLayerGroupRef.current = L.layerGroup(); // เปิด/ปิดได้จากสวิตช์สีผังเมืองรวม กทม.
    boundaryLayerGroupRef.current = L.layerGroup().addTo(map);
    parcelLayerGroupRef.current = L.layerGroup();
    btsLayerGroupRef.current = L.layerGroup().addTo(map);
    pinBoxLayerGroupRef.current = L.layerGroup().addTo(map);
    snapLineLayerGroupRef.current = L.layerGroup().addTo(map);
    drawLayerGroupRef.current = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      const z = map.getZoom();
      setCurrentZoom(z);
      if (boundariesGeoJsonRef.current) {
        renderDistrictBoundaries(boundariesGeoJsonRef.current, selectedDistrictRef.current);
      }
    });

    map.on('mousemove', (e) => {
      const { lat, lng } = e.latlng;
      setCursorCoords({
        lat: Number(lat.toFixed(6)),
        lon: Number(lng.toFixed(6)),
      });

      const pts = drawPointsRef.current;
      const tool = mapToolRef.current;
      if (pts.length === 1 && (tool === 'rectangle' || tool === 'circle')) {
        renderLivePreviewShape(pts[0], [lat, lng], tool);
      }
    });

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      const currentTool = mapToolRef.current;

      // พับเมนูชั้นข้อมูลขวาบนอัตโนมัติเมื่อคลิกบนแผนที่เพื่อไม่ให้บังแผนที่
      setIsLayerMenuOpen(false);
      setIsZoningFilterOpen(false);

      if (currentTool === 'pin') {
        handlePinValuation(lat, lng, 1, null, true);
      } else if (currentTool === 'polygon') {
        handlePolygonClick(lat, lng);
      } else if (currentTool === 'rectangle') {
        handleRectangleClick(lat, lng);
      } else if (currentTool === 'circle') {
        handleCircleClick(lat, lng);
      } else if (currentTool === 'ruler') {
        handleRulerClick(lat, lng);
      } else if (currentTool === 'compare') {
        handleAddComparePin(lat, lng);
      }
    });

    mapInstanceRef.current = map;

    // ResizeObserver เพื่ออัปเดตขนาดแผนที่อัตโนมัติเวลาพับ/กางแถบเมนูซ้าย ไม่ให้หมุดเบี้ยวไปขวาบน
    const ro = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize({ animate: false });
      }
    });
    ro.observe(mapContainerRef.current);

    loadSpatialLayers();
    setTimeout(() => {
      map.invalidateSize();
      handlePinValuation(startLat, startLon, null, 'ทั้งหมด', true);
    }, 150);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // जबพับหรือกางแถบเมนูซ้าย ให้คำนวณจุดกึ่งกลางแผนที่ใหม่ทันที
  useEffect(() => {
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize({ animate: true });
      }
    }, 200);
  }, [isSidebarOpen]);

  useEffect(() => {
    if (initialCenter && mapInstanceRef.current) {
      centerMapOnPoint(initialCenter.lat, initialCenter.lon, initialCenter.zoom || 15);
      handlePinValuation(initialCenter.lat, initialCenter.lon, null, 'ทั้งหมด', false);
    }
  }, [initialCenter]);

  useEffect(() => {
    if (role === 'investor') {
      fetchWatchlist();
      handleRunScreener();
    }
  }, [role]);

  const toggleBaseMap = (type) => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    if (type === 'google_hybrid') {
      tileLayerRef.current = L.tileLayer(
        'https://mt{s}.google.com/vt/lyrs=y&hl=th&x={x}&y={y}&z={z}',
        {
          subdomains: ['0', '1', '2', '3'],
          maxNativeZoom: 20,
          maxZoom: 22,
          keepBuffer: 6,
          attribution: 'Google Satellite Hybrid (TH)',
        }
      ).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer(
        'https://mt{s}.google.com/vt/lyrs=m&hl=th&x={x}&y={y}&z={z}',
        {
          subdomains: ['0', '1', '2', '3'],
          maxNativeZoom: 20,
          maxZoom: 22,
          keepBuffer: 6,
          attribution: 'Google Streets (TH · โหมดประหยัดเน็ต)',
        }
      ).addTo(map);
    }
    setBaseLayer(type);
  };

  // วาดเส้นปะแบ่งเขต 4 เขตตัวแทนอย่างคมชัดด้วย SVG + แรเงาเขตรอบข้างที่อยู่นอกขอบเขต
  const renderDistrictBoundaries = (geojsonData, activeDist = 'ทั้งหมด') => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map || !boundaryLayerGroupRef.current || !geojsonData) return;

    boundaryLayerGroupRef.current.clearLayers();

    const features = geojsonData.features || [];
    if (features.length === 0) return;

    // 1. วาดเขตรอบข้างที่ไม่ได้อยู่ใน 4 เขตตัวแทน (หรือไม่ได้ถูก Filter) ให้เป็นสีเทาดำโปร่งแสงพร้อมเส้นปะบางๆ
    features.forEach((feat) => {
      const distName = feat.properties?.ADM2_TH || '';
      const isTarget = Boolean(feat.properties?.is_target);
      const isActiveTarget =
        isTarget && (activeDist === 'ทั้งหมด' || activeDist === distName);

      if (!isActiveTarget) {
        L.geoJSON(feat, {
          interactive: false,
          style: {
            color: '#ef4444',
            weight: 1.2,
            opacity: 0.45,
            dashArray: '4, 6',
            fillColor: '#040b08',
            fillOpacity: 0.52,
          },
        }).addTo(boundaryLayerGroupRef.current);
      }
    });

    // 2. วาดเส้นปะขอบเขต 3 ชั้นสำหรับ 4 เขตตัวแทน (Halo สีเข้ม + เส้นปะสีแดงสด Google Maps + เส้นปะสีเขียวมะนาว)
    features.forEach((feat) => {
      const distName = feat.properties?.ADM2_TH || '';
      const isTarget = Boolean(feat.properties?.is_target);
      if (!isTarget) return;

      const isFocused = activeDist === 'ทั้งหมด' || activeDist === distName;
      if (!isFocused) return;

      // ชั้นที่ 1: เงาพื้นหลังเส้นขอบ (Dark Contrast Halo) เพื่อให้เส้นปะเด่นชัดบนภาพดาวเทียมทุกสภาพแสง
      L.geoJSON(feat, {
        interactive: false,
        style: {
          color: '#10231D',
          weight: 8,
          opacity: 0.85,
          fillOpacity: 0,
        },
      }).addTo(boundaryLayerGroupRef.current);

      // ชั้นที่ 2: เส้นปะหลักสีแดงสด (เหมือนเส้นปะแบ่งเขตใน Google Maps)
      L.geoJSON(feat, {
        interactive: false,
        style: {
          color: '#ff3b30',
          weight: 4,
          opacity: 1.0,
          dashArray: '12, 10',
          fillColor: '#A3E635',
          fillOpacity: 0.04,
        },
      }).addTo(boundaryLayerGroupRef.current);

      // ชั้นที่ 3: เส้นปะสลับสีเขียวมะนาวสะท้อนแสง
      L.geoJSON(feat, {
        interactive: false,
        style: {
          color: '#A3E635',
          weight: 3.5,
          opacity: 1.0,
          dashArray: '12, 10',
          dashOffset: '11',
          fillOpacity: 0,
        },
      }).addTo(boundaryLayerGroupRef.current);

      // ป้ายชื่อเขตประจำโซน (แสดงเฉพาะเมื่อซูมมุมกว้าง < 14 เพื่อไม่ให้บังหมุดและป้ายราคา 1 ตร.ว.)
      const center = feat.properties?.center;
      const curZ = map.getZoom ? map.getZoom() : 14;
      if (center && center.lat && center.lon && curZ < 14) {
        const labelMarker = L.marker([center.lat, center.lon], {
          interactive: false,
          icon: L.divIcon({
            className: 'tidin-district-badge-icon',
            html: `<div class="tidin-district-label">📍 เขต${distName}</div>`,
            iconSize: [110, 22],
            iconAnchor: [55, 11],
          }),
        });
        labelMarker.addTo(boundaryLayerGroupRef.current);
      }
    });
  };

  // Load Spatial Layers (Boundaries + BTS + Sample Parcels)
  const loadSpatialLayers = async () => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    try {
      const data = await api.getSpatialLayers();

      if (data.boundaries) {
        boundariesGeoJsonRef.current = data.boundaries;
        renderDistrictBoundaries(data.boundaries, selectedDistrictRef.current);
      }

      if (data.zoning) {
        zoningGeoJsonRef.current = data.zoning;
        renderZoningPolygons(data.zoning, zoningCategoryFilter);
      }

      if (btsLayerGroupRef.current) {
        btsLayerGroupRef.current.clearLayers();
        (data.bts_stations || []).forEach((st) => {
          const marker = L.circleMarker([st.lat, st.lon], {
            radius: 5,
            fillColor: '#38bdf8',
            color: '#10231D',
            weight: 1.5,
            fillOpacity: 0.95,
          });
          marker.bindPopup(
            `<div style="font-size:12px;">
              <strong style="color:#A3E635;"><i class="fa-solid fa-train-subway"></i> ${st.name}</strong><br/>
              <span>โครงข่าย: ${st.line}</span>
            </div>`
          );
          marker.addTo(btsLayerGroupRef.current);
        });
      }

      if (parcelLayerGroupRef.current) {
        parcelLayerGroupRef.current.clearLayers();
        (data.sample_parcels || []).forEach((p) => {
          let color = '#A3E635';
          if (p.evaprice >= 150000) color = '#ef4444';
          else if (p.evaprice >= 60000) color = '#f59e0b';
          else if (p.evaprice >= 25000) color = '#16834A';

          const dot = L.circleMarker([p.lat, p.lon], {
            radius: 4.5,
            fillColor: color,
            color: '#10231D',
            weight: 1,
            fillOpacity: 0.85,
          });
          dot.on('click', (ev) => {
            L.DomEvent.stopPropagation(ev);
            handlePinValuation(p.lat, p.lon, null, null, true);
          });
          dot.bindTooltip(
            `เขต${p.district} · เลขที่ดิน ${p.land_no} (฿${p.evaprice.toLocaleString()}/ตร.ว.)`,
            { direction: 'top' }
          );
          dot.addTo(parcelLayerGroupRef.current);
        });
      }
    } catch (err) {
      console.error('Failed to load spatial layers:', err);
    }
  };

  // Toggle Layer Visibility
  const handleToggleBts = () => {
    const map = mapInstanceRef.current;
    if (!map || !btsLayerGroupRef.current) return;
    if (showBtsLayer) map.removeLayer(btsLayerGroupRef.current);
    else btsLayerGroupRef.current.addTo(map);
    setShowBtsLayer(!showBtsLayer);
  };

  const handleToggleParcels = () => {
    const map = mapInstanceRef.current;
    if (!map || !parcelLayerGroupRef.current) return;
    if (showParcelsLayer) map.removeLayer(parcelLayerGroupRef.current);
    else parcelLayerGroupRef.current.addTo(map);
    setShowParcelsLayer(!showParcelsLayer);
  };

  const handleToggleBoundary = () => {
    const map = mapInstanceRef.current;
    if (!map || !boundaryLayerGroupRef.current) return;
    if (showBoundaryLayer) map.removeLayer(boundaryLayerGroupRef.current);
    else boundaryLayerGroupRef.current.addTo(map);
    setShowBoundaryLayer(!showBoundaryLayer);
  };

  // วาดชั้นสีผังเมืองรวม กทม. (Zoning & FAR Layer) พร้อมรองรับตัวกรองแยกหมวดสี
  const renderZoningPolygons = (geojsonData, catFilter = 'all') => {
    const L = window.L;
    const group = zoningLayerGroupRef.current;
    if (!L || !group || !geojsonData) return;

    group.clearLayers();
    const features = geojsonData.features || [];

    features.forEach((feat) => {
      const props = feat.properties || {};
      if (catFilter !== 'all' && props.category_id !== catFilter) return;

      const color = props.color_hex || '#facc15';
      const isRestricted = Boolean(props.is_restricted);

      const poly = L.geoJSON(feat, {
        interactive: false,
        style: {
          color: '#10231D',
          weight: 1.5,
          opacity: 0.85,
          fillColor: color,
          fillOpacity: isRestricted ? 0.58 : 0.42,
          dashArray: isRestricted ? '4, 4' : null,
        },
      }).addTo(group);

      // ป้ายรหัสโซนและค่า FAR ประจำบล็อกผังเมือง
      if (props.label_lat && props.label_lon) {
        const badge = L.marker([props.label_lat, props.label_lon], {
          interactive: false,
          icon: L.divIcon({
            className: 'zoning-label-icon',
            html: `<div style="padding:1px 6px;border-radius:6px;background:rgba(16,35,29,0.88);border:1.5px solid ${color};color:#F4F7F2;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.5);">
              <span style="color:${color};">■</span> ${props.zone_code} ${
              isRestricted ? '(ห้ามซื้อขาย)' : `(FAR ${props.far})`
            }
            </div>`,
            iconSize: [90, 20],
            iconAnchor: [45, 10],
          }),
        });
        badge.addTo(group);
      }
    });
  };

  const handleToggleZoning = (forceState = null) => {
    const map = mapInstanceRef.current;
    if (!map || !zoningLayerGroupRef.current) return;
    const nextState = forceState !== null ? forceState : !showZoningLayer;
    if (nextState) {
      renderZoningPolygons(zoningGeoJsonRef.current, zoningCategoryFilter);
      zoningLayerGroupRef.current.addTo(map);
      setIsZoningFilterOpen(true);
      setIsLayerMenuOpen(false);
    } else {
      map.removeLayer(zoningLayerGroupRef.current);
      setIsZoningFilterOpen(false);
    }
    setShowZoningLayer(nextState);
  };

  const handleSelectZoningFilter = (catId) => {
    setZoningCategoryFilter(catId);
    if (!showZoningLayer) {
      handleToggleZoning(true);
    } else {
      renderZoningPolygons(zoningGeoJsonRef.current, catId);
    }
  };

  // วาดกรอบสี่เหลี่ยมรอบจุดปักหมุดตามขนาดตารางวา (เริ่มต้นที่ 1 ตารางวา = 2x2 เมตร)
  const renderPinBoundingBox = (lat, lon, sqwah, pricePerSqw) => {
    const L = window.L;
    const group = pinBoxLayerGroupRef.current;
    if (!L || !group || !lat || !lon) return;

    group.clearLayers();

    const cleanSqwah = Math.max(1, Number(sqwah || 1));
    const areaSqm = cleanSqwah * 4.0;
    const sideMeters = Math.sqrt(areaSqm); // 1 ตร.ว. = 4 ตร.ม. -> กว้าง 2 เมตร x ยาว 2 เมตร
    const halfSideM = sideMeters / 2.0;

    const dLat = halfSideM / 111320.0;
    const dLon = halfSideM / (111320.0 * Math.cos((lat * Math.PI) / 180.0));

    const boxCoords = [
      [lat - dLat, lon - dLon],
      [lat - dLat, lon + dLon],
      [lat + dLat, lon + dLon],
      [lat + dLat, lon - dLon],
    ];

    const rect = L.polygon(boxCoords, {
      color: '#A3E635',
      weight: 3,
      fillColor: '#16834A',
      fillOpacity: 0.42,
      interactive: false,
    }).addTo(group);

    const totalPrice = Math.round(cleanSqwah * (pricePerSqw || 0));
    const sideText = sideMeters % 1 === 0 ? sideMeters.toFixed(0) : sideMeters.toFixed(1);

    rect
      .bindTooltip(
        `<div style="text-align:center;">
          <div>📐 กรอบที่ดิน ${cleanSqwah.toLocaleString()} ตร.ว. (${sideText}×${sideText} ม.)</div>
          <div style="color:#F4F7F2;font-size:11px;">มูลค่า ฿${totalPrice.toLocaleString()} บาท</div>
        </div>`,
        {
          permanent: true,
          direction: 'top',
          offset: [0, -14],
          className: 'tidin-area-tooltip',
        }
      )
      .openTooltip();
  };

  // อัปเดตกรอบสี่เหลี่ยมรอบหมุดอัตโนมัติเมื่อผู้ใช้เปลี่ยนตัวเลข ไร่-งาน-ตารางวา หรือสลับปีฐานราคา
  useEffect(() => {
    if (mapTool !== 'pin') {
      if (pinBoxLayerGroupRef.current) {
        pinBoxLayerGroupRef.current.clearLayers();
      }
      return;
    }
    if (valuationData && mapTool === 'pin') {
      const p2569 =
        valuationData.valuation?.predicted_price_2569_sqwah ||
        valuationData.valuation?.predicted_price_sqwah ||
        0;
      const p2562 = valuationData.valuation?.raw_price_2562_sqwah || p2569;
      const activeP = priceBaseYear === '2569' ? p2569 : p2562;
      renderPinBoundingBox(
        valuationData.coordinates.lat,
        valuationData.coordinates.lon,
        totalCustomSqwah,
        activeP
      );
    }
  }, [totalCustomSqwah, priceBaseYear, valuationData, mapTool]);

  // ============================================================================
  // DRAWING & MEASUREMENT TOOLS (6 Tools LandsMaps Style)
  // ============================================================================
  const clearDrawingsOnly = () => {
    if (drawLayerGroupRef.current) {
      drawLayerGroupRef.current.clearLayers();
    }
    if (previewShapeRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(previewShapeRef.current);
      previewShapeRef.current = null;
    }
    setDrawPoints([]);
    drawPointsRef.current = [];
    setPolygonAreaInfo(null);
    setRulerDistanceM(0);
  };

  const handleSelectDrawTool = (nextTool) => {
    clearDrawingsOnly();
    setMapTool(nextTool);
    mapToolRef.current = nextTool;
    setIsLayerMenuOpen(false);
    setIsZoningFilterOpen(false);

    if (nextTool === 'pin') {
      // รีเซ็ตขนาดกรอบที่ดินกลับมาเป็น 1 ตารางวา (0 ไร่ 0 งาน 1 ตร.ว. = 2x2 เมตร) เสมอเมื่อสลับกลับมาโหมดปักหมุด
      setRaiInput(0);
      setNganInput(0);
      setSqwahInput(1);
      setPolygonAreaInfo(null);
    } else if (pinBoxLayerGroupRef.current) {
      // ซ่อนกรอบสี่เหลี่ยม 1 ตร.ว. ของหมุดขณะกำลังใช้เครื่องมือวาดรูปหรือวัดระยะ
      pinBoxLayerGroupRef.current.clearLayers();
    }
  };

  const handleUndoVertex = () => {
    const pts = drawPointsRef.current;
    if (pts.length === 0) return;
    const nextPts = pts.slice(0, -1);
    setDrawPoints(nextPts);
    drawPointsRef.current = nextPts;

    if (mapToolRef.current === 'polygon') {
      redrawPolygonOnMap(nextPts);
    } else if (mapToolRef.current === 'ruler') {
      redrawRulerOnMap(nextPts);
    } else {
      clearDrawingsOnly();
    }
  };

  const renderLivePreviewShape = (pt1, pt2, tool) => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (previewShapeRef.current) {
      map.removeLayer(previewShapeRef.current);
      previewShapeRef.current = null;
    }

    if (tool === 'rectangle') {
      const box = [
        [pt1[0], pt1[1]],
        [pt1[0], pt2[1]],
        [pt2[0], pt2[1]],
        [pt2[0], pt1[1]],
      ];
      previewShapeRef.current = L.polygon(box, {
        color: '#A3E635',
        weight: 2.5,
        dashArray: '6, 4',
        fillColor: '#16834A',
        fillOpacity: 0.25,
        interactive: false,
      }).addTo(map);
    } else if (tool === 'circle') {
      const radiusM = haversineMeters(pt1[0], pt1[1], pt2[0], pt2[1]);
      previewShapeRef.current = L.circle(pt1, {
        radius: radiusM,
        color: '#A3E635',
        weight: 2.5,
        dashArray: '6, 4',
        fillColor: '#16834A',
        fillOpacity: 0.25,
        interactive: false,
      }).addTo(map);
    }
  };

  const submitAndRenderAreaPolygon = async (coordsList, extraLabel = '') => {
    const L = window.L;
    const group = drawLayerGroupRef.current;
    if (!L || !group || coordsList.length < 3) return;

    group.clearLayers();

    const polyLayer = L.polygon(coordsList, {
      color: '#A3E635',
      weight: 3.5,
      fillColor: '#16834A',
      fillOpacity: 0.38,
      interactive: false,
    }).addTo(group);

    coordsList.slice(0, 12).forEach(([lt, ln]) => {
      L.circleMarker([lt, ln], {
        radius: 5.5,
        fillColor: '#A3E635',
        color: '#10231D',
        weight: 2,
        fillOpacity: 1,
        interactive: false,
      }).addTo(group);
    });

    setLoadingVal(true);
    try {
      const polyRes = await api.valuatePolygon(coordsList, selectedDistrictRef.current);
      if (polyRes.out_of_bounds) {
        clearDrawingsOnly();
        showOutOfBoundsAlert(polyRes);
        return;
      }

      const areaInfo = polyRes.area_measurement;
      const valRes = polyRes.valuation_result;
      setPolygonAreaInfo(areaInfo);
      setValuationData(valRes);
      setRaiInput(areaInfo.rai);
      setNganInput(areaInfo.ngan);
      setSqwahInput(areaInfo.sqwah);
      setSidebarSection('calculator');

      const priceSqw = valRes?.valuation?.predicted_price_sqwah || 0;
      const totalBaht = Math.round(priceSqw * areaInfo.total_sqwah);

      polyLayer
        .bindTooltip(
          `<div>
            <div>📐 ${extraLabel ? extraLabel + ' · ' : ''}${areaInfo.thai_text}</div>
            <div style="color:#F4F7F2;font-size:11px;">มูลค่ารวม ≈ ฿${totalBaht.toLocaleString()} บาท</div>
          </div>`,
          {
            permanent: true,
            direction: 'center',
            className: 'tidin-area-tooltip',
          }
        )
        .openTooltip();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVal(false);
    }
  };

  const redrawPolygonOnMap = (coordsList) => {
    const L = window.L;
    const group = drawLayerGroupRef.current;
    if (!L || !group) return;
    group.clearLayers();

    coordsList.forEach(([lt, ln]) => {
      L.circleMarker([lt, ln], {
        radius: 6,
        fillColor: '#A3E635',
        color: '#10231D',
        weight: 2,
        fillOpacity: 1,
        interactive: false,
      }).addTo(group);
    });

    if (coordsList.length === 2) {
      L.polyline(coordsList, {
        color: '#A3E635',
        weight: 3,
        dashArray: '6, 4',
        interactive: false,
      }).addTo(group);
    } else if (coordsList.length >= 3) {
      submitAndRenderAreaPolygon(coordsList);
    }
  };

  const handlePolygonClick = (lat, lon) => {
    const nextCoords = [...drawPointsRef.current, [lat, lon]];
    setDrawPoints(nextCoords);
    drawPointsRef.current = nextCoords;
    redrawPolygonOnMap(nextCoords);
  };

  const handleRectangleClick = (lat, lon) => {
    const pts = drawPointsRef.current;
    if (pts.length === 0) {
      const next = [[lat, lon]];
      setDrawPoints(next);
      drawPointsRef.current = next;
      const L = window.L;
      if (L && drawLayerGroupRef.current) {
        drawLayerGroupRef.current.clearLayers();
        L.circleMarker([lat, lon], {
          radius: 6,
          fillColor: '#A3E635',
          color: '#10231D',
          weight: 2,
          fillOpacity: 1,
          interactive: false,
        }).addTo(drawLayerGroupRef.current);
      }
    } else {
      if (previewShapeRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(previewShapeRef.current);
        previewShapeRef.current = null;
      }
      const p1 = pts[0];
      const p2 = [lat, lon];
      const box = [
        [p1[0], p1[1]],
        [p1[0], p2[1]],
        [p2[0], p2[1]],
        [p2[0], p1[1]],
      ];
      setDrawPoints([]);
      drawPointsRef.current = [];
      submitAndRenderAreaPolygon(box, 'กรอบสี่เหลี่ยม');
    }
  };

  const handleCircleClick = (lat, lon) => {
    const pts = drawPointsRef.current;
    if (pts.length === 0) {
      const next = [[lat, lon]];
      setDrawPoints(next);
      drawPointsRef.current = next;
      const L = window.L;
      if (L && drawLayerGroupRef.current) {
        drawLayerGroupRef.current.clearLayers();
        L.circleMarker([lat, lon], {
          radius: 6,
          fillColor: '#A3E635',
          color: '#10231D',
          weight: 2,
          fillOpacity: 1,
          interactive: false,
        }).addTo(drawLayerGroupRef.current);
      }
    } else {
      if (previewShapeRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(previewShapeRef.current);
        previewShapeRef.current = null;
      }
      const center = pts[0];
      const radiusM = Math.max(5, Math.round(haversineMeters(center[0], center[1], lat, lon)));
      const circlePoly = circleToPolygonCoords(center[0], center[1], radiusM, 32);
      setDrawPoints([]);
      drawPointsRef.current = [];
      submitAndRenderAreaPolygon(circlePoly, `รัศมี ${radiusM.toLocaleString()} ม.`);
    }
  };

  const redrawRulerOnMap = (coordsList) => {
    const L = window.L;
    const group = drawLayerGroupRef.current;
    if (!L || !group) return;
    group.clearLayers();

    let totalM = 0;
    coordsList.forEach(([lt, ln], idx) => {
      if (idx > 0) {
        totalM += haversineMeters(
          coordsList[idx - 1][0],
          coordsList[idx - 1][1],
          lt,
          ln
        );
      }
      L.circleMarker([lt, ln], {
        radius: 5.5,
        fillColor: '#facc15',
        color: '#10231D',
        weight: 2,
        fillOpacity: 1,
        interactive: false,
      }).addTo(group);
    });

    setRulerDistanceM(Math.round(totalM));

    if (coordsList.length >= 2) {
      const line = L.polyline(coordsList, {
        color: '#facc15',
        weight: 3.5,
        dashArray: '8, 6',
        interactive: false,
      }).addTo(group);

      const disp =
        totalM >= 1000
          ? `${(totalM / 1000).toFixed(2)} กิโลเมตร (${Math.round(totalM).toLocaleString()} ม.)`
          : `${Math.round(totalM).toLocaleString()} เมตร`;

      line
        .bindTooltip(`📏 ระยะทางรวม: ${disp}`, {
          permanent: true,
          direction: 'center',
          className: 'tidin-area-tooltip',
        })
        .openTooltip();
    }
  };

  const handleRulerClick = (lat, lon) => {
    const nextCoords = [...drawPointsRef.current, [lat, lon]];
    setDrawPoints(nextCoords);
    drawPointsRef.current = nextCoords;
    redrawRulerOnMap(nextCoords);
  };

  // Pin & Predict Handler (พร้อมจัดตำแหน่งหมุดให้อยู่กึ่งกลางหน้าจอเสมอ)
  const handlePinValuation = async (
    lat,
    lon,
    customSqwah = null,
    overrideDistFilter = null,
    shouldCenter = true
  ) => {
    setLoadingVal(true);
    try {
      // หากเป็นการคลิกปักหมุดใหม่ (customSqwah === 1) หรือมีกรอบหลายเหลี่ยมค้างอยู่ ให้รีเซ็ตขนาดกลับเป็น 1 ตร.ว. (2x2 ม.)
      let areaToUse = customSqwah || totalCustomSqwah;
      if (customSqwah === 1 || polygonAreaInfo) {
        areaToUse = 1;
        setRaiInput(0);
        setNganInput(0);
        setSqwahInput(1);
        setPolygonAreaInfo(null);
        if (drawLayerGroupRef.current) {
          drawLayerGroupRef.current.clearLayers();
        }
      }
      const distFilter =
        overrideDistFilter !== null ? overrideDistFilter : selectedDistrictRef.current;
      const res = await api.valuatePin(lat, lon, areaToUse, distFilter);

      if (res.out_of_bounds) {
        showOutOfBoundsAlert(res);
        return;
      }

      const finalLat = res.coordinates.lat;
      const finalLon = res.coordinates.lon;
      const snapInfo = res.snap_info;

      const L = window.L;
      const map = mapInstanceRef.current;
      if (L && map) {
        if (pinMarkerRef.current) {
          map.removeLayer(pinMarkerRef.current);
        }
        if (snapLineLayerGroupRef.current) {
          snapLineLayerGroupRef.current.clearLayers();
        }

        // หากคลิกโดนคลองน้ำ ถนนสายหลัก หรือโซนราชการ (FAR=0) ให้วาดจุดที่คลิกเดิมและลากเส้นปะชี้มายังจุดพื้นดินที่ขยับไป
        if (snapInfo && snapInfo.snapped) {
          const origMarker = L.circleMarker([snapInfo.original_lat, snapInfo.original_lon], {
            radius: 6,
            fillColor: '#f59e0b',
            color: '#10231D',
            weight: 2,
            fillOpacity: 0.95,
          }).addTo(snapLineLayerGroupRef.current);
          origMarker.bindTooltip(`⚠️ จุดที่คลิกเดิม (${snapInfo.obstacle_label})`, {
            direction: 'top',
          });

          L.polyline(
            [
              [snapInfo.original_lat, snapInfo.original_lon],
              [finalLat, finalLon],
            ],
            {
              color: '#f59e0b',
              weight: 3,
              dashArray: '6, 6',
            }
          ).addTo(snapLineLayerGroupRef.current);

          if (window.Swal) {
            window.Swal.fire({
              icon: 'warning',
              title: 'หมุดพื้นที่ดังกล่าวไม่สามารถประเมินได้',
              html: `
                <div style="font-size:13.5px;color:#F4F7F2;line-height:1.65;text-align:left;">
                  <div style="margin-bottom:6px;">
                    <strong>สิ่งที่ตรวจพบ:</strong> <span style="color:#fbbf24;">${snapInfo.obstacle_name}</span>
                  </div>
                  <div style="margin-bottom:6px;">
                    <strong>สาเหตุ:</strong> ${snapInfo.obstacle_label} ไม่สามารถประเมินราคาซื้อ-ขายเอกชนได้ตามเกณฑ์ผังเมืองรวม กทม.
                  </div>
                  <div style="padding:8px 10px;border-radius:10px;background:#183D2B;border:1px solid #A3E635;color:#A3E635;font-weight:600;">
                    ✅ ระบบได้ขยับหมุดไปยังพื้นดินเอกชนข้างเคียง (ห่างออกมา ${snapInfo.snap_distance_m} เมตร · โซน ${snapInfo.snapped_zone || res.location_context.zoning_zone}) และตีกรอบ 1 ตร.ว. ให้เรียบร้อยแล้ว
                  </div>
                </div>
              `,
              background: '#10231D',
              color: '#F4F7F2',
              confirmButtonColor: '#65A30D',
              confirmButtonText: 'รับทราบและดูราคาประเมิน',
            });
          }
        }

        const pinIcon = L.divIcon({
          className: 'custom-tidin-pin',
          html: `<div style="width:28px;height:28px;border-radius:50%;background:#10231D;border:2.5px solid #A3E635;display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(163,230,53,0.95);color:#A3E635;font-size:13px;">
            <i class="fa-solid fa-location-dot"></i>
          </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        pinMarkerRef.current = L.marker([finalLat, finalLon], { icon: pinIcon }).addTo(map);

        const activePrice =
          priceBaseYear === '2569'
            ? res.valuation.predicted_price_2569_sqwah
            : res.valuation.raw_price_2562_sqwah;
        renderPinBoundingBox(finalLat, finalLon, areaToUse, activePrice);

        if (shouldCenter) {
          map.invalidateSize({ animate: false });
          map.panTo([finalLat, finalLon], { animate: true, duration: 0.4 });
        }
      }

      setValuationData(res);
      setWhatIfParams({
        new_dist_bts_m: Math.max(50, Math.round(res.location_context.dist_bts_m * 0.4)),
        new_dist_road_m: Math.max(10, Math.round(res.location_context.dist_road_m * 0.5)),
        new_zoning_far: Math.min(10, Number((res.location_context.zoning_far + 2.0).toFixed(1))),
        years_ahead: 5,
      });
      setWhatIfResult(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVal(false);
    }
  };

  const handleGenerateSamplePlotPolygon = () => {
    const centerLat = valuationData?.coordinates?.lat || 13.7262;
    const centerLon = valuationData?.coordinates?.lon || 100.5238;
    clearDrawingsOnly();
    setMapTool('polygon');
    mapToolRef.current = 'polygon';

    const dLat = 0.00022;
    const dLon = 0.00022;
    const box = [
      [centerLat - dLat, centerLon - dLon],
      [centerLat - dLat, centerLon + dLon],
      [centerLat + dLat, centerLon + dLon],
      [centerLat + dLat, centerLon - dLon],
    ];

    setDrawPoints(box);
    drawPointsRef.current = box;

    centerMapOnPoint(centerLat, centerLon, 18);
    submitAndRenderAreaPolygon(box, 'แปลงตัวอย่าง');
  };

  // D-Value Right Vertical Control Actions
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleResetView = () => {
    const centers = {
      บางรัก: [13.7262, 100.5238, 15],
      จตุจักร: [13.8285, 100.5597, 14],
      บางแค: [13.7098, 100.4042, 13],
      หนองจอก: [13.8556, 100.8625, 12],
    };
    if (centers[selectedDistrict]) {
      centerMapOnPoint(
        centers[selectedDistrict][0],
        centers[selectedDistrict][1],
        centers[selectedDistrict][2]
      );
    } else {
      centerMapOnPoint(13.78, 100.60, 11);
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        centerMapOnPoint(latitude, longitude, 16);
        handlePinValuation(latitude, longitude, null, null, true);
      },
      () => {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'info',
            title: 'ไม่สามารถดึงพิกัด GPS ได้',
            text: 'กรุณาอนุญาตการเข้าถึงตำแหน่งที่ตั้งบนเบราว์เซอร์ของคุณ',
            background: '#10231D',
            color: '#F4F7F2',
            confirmButtonColor: '#65A30D',
          });
        }
      }
    );
  };

  const handleAddComparePin = async (lat, lon) => {
    const check = await api.valuatePin(lat, lon, totalCustomSqwah, 'ทั้งหมด');
    if (check.out_of_bounds) {
      showOutOfBoundsAlert(check);
      return;
    }

    const L = window.L;
    const map = mapInstanceRef.current;
    const currentList = comparePinsRef.current;
    if (currentList.length >= 3) {
      handleClearComparePins();
    }
    const nextIdx = (comparePinsRef.current.length % 3) + 1;
    const label = `หมุดทำเล #${nextIdx}`;
    const updated = [...comparePinsRef.current, { label, lat, lon, area_sqwah: totalCustomSqwah }];
    setComparePins(updated);
    comparePinsRef.current = updated;

    if (L && map) {
      const badgeColors = ['#A3E635', '#38bdf8', '#f59e0b'];
      const cIcon = L.divIcon({
        className: 'compare-pin-icon',
        html: `<div style="padding:3px 8px;border-radius:99px;background:#10231D;border:2px solid ${
          badgeColors[(nextIdx - 1) % 3]
        };color:#F4F7F2;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.5);">
          #${nextIdx}
        </div>`,
        iconSize: [44, 24],
      });
      const m = L.marker([lat, lon], { icon: cIcon }).addTo(map);
      compareMarkersRef.current.push(m);
      centerMapOnPoint(lat, lon);
    }

    try {
      const res = await api.compareLocations(updated);
      setCompareResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearComparePins = () => {
    const map = mapInstanceRef.current;
    if (map) {
      compareMarkersRef.current.forEach((m) => map.removeLayer(m));
      compareMarkersRef.current = [];
    }
    setComparePins([]);
    comparePinsRef.current = [];
    setCompareResult(null);
  };

  const handleLoadSampleComparison = async () => {
    handleClearComparePins();
    const samples = [
      { label: 'ทำเล A (สีลม-บางรัก)', lat: 13.7262, lon: 100.5238, area_sqwah: 100 },
      { label: 'ทำเล B (หมอชิต-จตุจักร)', lat: 13.8045, lon: 100.5532, area_sqwah: 100 },
      { label: 'ทำเล C (หลักสอง-บางแค)', lat: 13.7128, lon: 100.4085, area_sqwah: 100 },
    ];
    setComparePins(samples);
    comparePinsRef.current = samples;

    const L = window.L;
    const map = mapInstanceRef.current;
    if (L && map) {
      const badgeColors = ['#A3E635', '#38bdf8', '#f59e0b'];
      samples.forEach((s, i) => {
        const cIcon = L.divIcon({
          className: 'compare-pin-icon',
          html: `<div style="padding:3px 8px;border-radius:99px;background:#10231D;border:2px solid ${badgeColors[i]};color:#F4F7F2;font-weight:700;font-size:11px;white-space:nowrap;">
            #${i + 1}
          </div>`,
          iconSize: [44, 24],
        });
        const m = L.marker([s.lat, s.lon], { icon: cIcon }).addTo(map);
        compareMarkersRef.current.push(m);
      });
      centerMapOnPoint(13.755, 100.495, 11);
    }

    const res = await api.compareLocations(samples);
    setCompareResult(res);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await api.searchParcels(searchQuery, selectedDistrict);
      setSearchResults(res.results || []);
      setShowSearchDropdown(true);
    } catch (err) {
      console.error(err);
    }
  };

  // เมื่อคลิกเลือกผลการค้นหา ให้จัดตำแหน่งหมุดอยู่กึ่งกลางหน้าจอพอดี
  const handleSelectSearchResult = (item) => {
    setShowSearchDropdown(false);
    centerMapOnPoint(item.lat, item.lon, 17);
    handlePinValuation(item.lat, item.lon, null, 'ทั้งหมด', true);
  };

  const handleRunWhatIf = async () => {
    if (!valuationData) return;
    try {
      const res = await api.simulateWhatIf({
        lat: valuationData.coordinates.lat,
        lon: valuationData.coordinates.lon,
        ...whatIfParams,
      });
      setWhatIfResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunScreener = async () => {
    try {
      const res = await api.screenUndervalued(screenerFilter);
      setScreenerItems(res.opportunities || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWatchlist = async () => {
    try {
      const res = await api.getWatchlist();
      setWatchlist(res.items || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCurrentToWatchlist = async () => {
    if (!valuationData) return;
    try {
      await api.addWatchlist({
        title: `แปลงที่ดินเขต${valuationData.location_context.district} (ใกล้${valuationData.location_context.nearest_bts_name})`,
        district: valuationData.location_context.district,
        urban_tier: valuationData.location_context.urban_tier,
        latitude: valuationData.coordinates.lat,
        longitude: valuationData.coordinates.lon,
        area_sqwah: totalCustomSqwah,
        predicted_price_sqwah: valuationData.valuation.predicted_price_sqwah,
        official_price_sqwah: valuationData.valuation.official_price_sqwah,
        wqs_score: valuationData.valuation.wqs_score,
        zoning_zone: valuationData.location_context.zoning_zone,
        zoning_far: valuationData.location_context.zoning_far,
        dist_bts_m: valuationData.location_context.dist_bts_m,
        nearest_bts_name: valuationData.location_context.nearest_bts_name,
        notes: `ระวาง ${valuationData.coordinates.sheet_code} · เกรดทำเล ${valuationData.valuation.location_grade}`,
      });
      setSaveSuccessMsg('บันทึกแปลงที่ดินเข้าพอร์ต Watchlist เรียบร้อย!');
      fetchWatchlist();
      setTimeout(() => setSaveSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWatchlist = async (id) => {
    try {
      await api.deleteWatchlist(id);
      fetchWatchlist();
    } catch (err) {
      console.error(err);
    }
  };

  const price2569 =
    valuationData?.valuation?.predicted_price_2569_sqwah ||
    valuationData?.valuation?.predicted_price_sqwah ||
    0;
  const price2562 =
    valuationData?.valuation?.raw_price_2562_sqwah || price2569;
  const pricePerSqwah = priceBaseYear === '2569' ? price2569 : price2562;
  const totalPlotValue = pricePerSqwah * totalCustomSqwah;
  const totalPlotValue2562 = price2562 * totalCustomSqwah;
  const totalPlotValue2569 = price2569 * totalCustomSqwah;
  const infAdj = valuationData?.valuation?.inflation_adjustment;

  const drawToolHelpText = {
    pin: 'คลิกภายในเส้นปะสีแดง-เขียวของ 4 เขตตัวแทน เพื่อประเมินราคาที่ดิน',
    ruler: `คลิกวางจุดวัดระยะทาง (${drawPoints.length} จุด · รวม ${rulerDistanceM.toLocaleString()} ม.)`,
    polygon: `คลิกวางมุมที่ดิน 3 จุดขึ้นไปเพื่อคำนวณ ไร่-งาน-ตารางวา (${drawPoints.length} มุม)`,
    rectangle:
      drawPoints.length === 0
        ? 'คลิกจุดที่ 1 (มุมเริ่มต้นกรอบสี่เหลี่ยม)'
        : 'เลื่อนเมาส์และคลิกจุดที่ 2 (มุมตรงข้าม) เพื่อคำนวณ ไร่-งาน-วา',
    circle:
      drawPoints.length === 0
        ? 'คลิกจุดศูนย์กลางของวงกลมที่ดิน'
        : 'เลื่อนเมาส์และคลิกกำหนดรัศมีวงกลม เพื่อคำนวณ ไร่-งาน-วา',
    compare: `คลิกปักหมุดเปรียบเทียบทำเลสูงสุด 3 จุด (${comparePins.length}/3 หมุด)`,
  };

  const showFullLegalDisclaimerModal = () => {
    const Swal = window.Swal;
    const detailText =
      'ผลการประเมินและการคาดการณ์แนวโน้มราคาในอนาคตจัดทำขึ้นเพื่อเป็นข้อมูลอ้างอิงเบื้องต้นเท่านั้น ไม่ถือเป็นคำแนะนำทางการเงิน การลงทุน หรือการรับรองมูลค่าทรัพย์สินตามกฎหมาย มูลค่าซื้อขายจริงอาจเปลี่ยนแปลงได้ตามสภาพคล่อง สภาพเศรษฐกิจมหภาค นโยบายภาครัฐ และรายละเอียดเฉพาะของแปลงที่ดิน ผู้พัฒนาแพลตฟอร์มขอสงวนสิทธิ์ไม่รับผิดชอบต่อความเสียหายใดๆ ที่เกิดจากการนำข้อมูลนี้ไปใช้อ้างอิง';
    if (Swal) {
      Swal.fire({
        icon: 'info',
        title: 'ข้อจำกัดความรับผิดชอบทางกฎหมาย (Legal Disclaimer)',
        html: `<div style="font-size:13.5px;color:#F4F7F2;line-height:1.7;text-align:left;">${detailText}</div>`,
        background: '#10231D',
        color: '#F4F7F2',
        confirmButtonColor: '#65A30D',
        confirmButtonText: 'รับทราบ',
      });
    } else {
      alert(detailText);
    }
  };

  return (
    <div className="relative w-full flex-1 min-h-0 bg-[#10231D] overflow-hidden flex flex-row">
      {/* ================================================================== */}
      {/* COLLAPSIBLE LEFT CONTROL & ANALYTICS SIDEBAR (Full-Width on Mobile, Side Panel on Desktop) */}
      {/* ================================================================== */}
      {isSidebarOpen && (
        <aside className="absolute lg:relative inset-0 lg:inset-auto w-full sm:w-[410px] lg:w-[420px] xl:w-[445px] h-full bg-[#10231D] text-[#F4F7F2] border-r border-[#183D2B] flex flex-col z-[600] lg:z-20 shadow-2xl shrink-0 transition-all">
          {/* 1. Search Bar & District Boundary Filter + Collapse Button */}
          <div className="p-3 bg-[#183D2B] border-b border-[#16834A]/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#A3E635] flex items-center gap-1.5">
                <i className="fa-solid fa-sliders"></i>
                <span>แผงค้นหาและผลการประเมินราคา AI</span>
              </span>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="px-3 py-1 rounded-lg bg-[#65A30D] lg:bg-[#10231D] hover:bg-[#16834A] text-[#F4F7F2] text-[11px] font-bold flex items-center gap-1.5 border border-[#A3E635]/60 transition-all shadow"
                title="พับเก็บแผงด้านซ้ายเพื่อดูแผนที่เต็มจอ"
              >
                <i className="fa-solid fa-map-location-dot lg:fa-angles-left text-[#A3E635]"></i>
                <span className="lg:hidden">ดูแผนที่เต็มจอ</span>
                <span className="hidden lg:inline">พับเก็บ</span>
              </button>
            </div>

            <form onSubmit={handleSearch} className="flex gap-1.5 relative">
              <select
                value={selectedDistrict}
                onChange={(e) => {
                  const dist = e.target.value;
                  setSelectedDistrict(dist);
                  selectedDistrictRef.current = dist;
                  renderDistrictBoundaries(boundariesGeoJsonRef.current, dist);

                  const centers = {
                    บางรัก: [13.7262, 100.5238, 15],
                    จตุจักร: [13.8285, 100.5597, 14],
                    บางแค: [13.7098, 100.4042, 13],
                    หนองจอก: [13.8556, 100.8625, 12],
                  };
                  if (centers[dist]) {
                    centerMapOnPoint(centers[dist][0], centers[dist][1], centers[dist][2]);
                    handlePinValuation(centers[dist][0], centers[dist][1], null, dist, false);
                  } else if (dist === 'ทั้งหมด') {
                    centerMapOnPoint(13.78, 100.60, 11);
                  }
                }}
                className="px-2 py-2 rounded-xl bg-[#10231D] border border-[#16834A]/50 text-xs text-[#A3E635] font-semibold focus:outline-none"
              >
                <option value="ทั้งหมด">ทุกเขต (4 เขต)</option>
                <option value="บางรัก">เขตบางรัก</option>
                <option value="จตุจักร">เขตจตุจักร</option>
                <option value="บางแค">เขตบางแค</option>
                <option value="หนองจอก">เขตหนองจอก</option>
              </select>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาเลขที่ดิน, ระวาง, สถานี..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#10231D] border border-[#16834A]/50 text-xs text-[#F4F7F2] placeholder-[#F4F7F2]/40 focus:outline-none focus:border-[#A3E635]"
              />

              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-xs font-bold transition-all"
                title="ค้นหาแปลงที่ดิน"
              >
                <i className="fa-solid fa-magnifying-glass"></i>
              </button>

              {showSearchDropdown && (
                <div className="absolute top-11 left-0 right-0 bg-[#10231D] border-2 border-[#A3E635] rounded-xl shadow-2xl max-h-60 overflow-y-auto z-50 p-2 space-y-1">
                  <div className="flex items-center justify-between px-2 py-1 text-[11px] text-[#A3E635] border-b border-[#183D2B]">
                    <span>ผลการค้นหา ({searchResults.length} รายการ)</span>
                    <button
                      type="button"
                      onClick={() => setShowSearchDropdown(false)}
                      className="text-[#F4F7F2]/60 hover:text-[#F4F7F2]"
                    >
                      ปิด ✕
                    </button>
                  </div>
                  {searchResults.length === 0 ? (
                    <div className="p-3 text-xs text-center text-[#F4F7F2]/60">
                      ไม่พบข้อมูลที่ตรงกับคำค้นหา
                    </div>
                  ) : (
                    searchResults.map((item, i) => (
                      <button
                        key={`${item.sheet_code}_${item.land_no}_${i}`}
                        type="button"
                        onClick={() => handleSelectSearchResult(item)}
                        className="w-full text-left p-2 rounded-lg hover:bg-[#183D2B] transition-colors flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#F4F7F2]">
                            เลขที่ดิน {item.land_no} · เขต{item.district}
                          </div>
                          <div className="text-[10px] text-[#F4F7F2]/70">
                            ระวาง {item.sheet_code} · ใกล้ {item.nearest_bts_name}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-[#A3E635]">
                            ฿{item.official_price_sqwah.toLocaleString()}/ตร.ว.
                          </div>
                          <div className="text-[10px] text-[#16834A]">ผังเมือง {item.zoning_zone}</div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </form>

            {/* Role Banner inside Left Panel */}
            <div className="flex items-center justify-between bg-[#10231D] px-3 py-1.5 rounded-xl border border-[#16834A]/30">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`w-2 h-2 rounded-full ${
                    role === 'investor' ? 'bg-[#A3E635]' : 'bg-[#16834A]'
                  }`}
                />
                <span className="font-bold text-[#F4F7F2] flex items-center gap-1.5">
                  <i
                    className={`fa-solid ${
                      role === 'citizen' ? 'fa-user' : 'fa-briefcase'
                    } text-[#A3E635]`}
                  ></i>
                  <span>
                    {role === 'citizen' ? 'โหมดประชาชนทั่วไป' : 'โหมดนักลงทุน (Investor Pro)'}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextRole = role === 'citizen' ? 'investor' : 'citizen';
                  onSelectRole(nextRole);
                  if (nextRole === 'citizen' && sidebarSection === 'investor') {
                    setSidebarSection('valuation');
                  }
                }}
                className="text-[11px] font-semibold text-[#A3E635] hover:underline flex items-center gap-1"
              >
                <span>สลับไปโหมด{role === 'citizen' ? 'นักลงทุน' : 'ประชาชน'}</span>
                <i className="fa-solid fa-repeat"></i>
              </button>
            </div>
          </div>

          {/* CATEGORY SELECTOR BAR (Friendly 3-Button Menu using FontAwesome icons so users choose which section to view) */}
          <div className="px-3.5 pt-2.5 pb-2 bg-[#10231D]/95 border-b border-[#183D2B] space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#F4F7F2]/75 px-0.5">
              <span className="flex items-center gap-1.5 font-medium">
                <i className="fa-solid fa-compass text-[#A3E635]"></i>
                <span>เลือกหมวดข้อมูลที่ต้องการดู:</span>
              </span>
              <span className="text-[10px] text-[#A3E635] font-semibold">
                {sidebarSection === 'valuation'
                  ? 'หมวด 1/3 · ราคาประเมิน AI'
                  : sidebarSection === 'calculator'
                  ? 'หมวด 2/3 · คำนวณที่ดิน & ภาษี'
                  : 'หมวด 3/3 · วิเคราะห์นักลงทุน'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                {
                  id: 'valuation',
                  icon: 'fa-sack-dollar',
                  label: 'ราคาประเมิน',
                  sub: 'ผล AI & ทำเลรอบข้าง',
                },
                {
                  id: 'calculator',
                  icon: 'fa-calculator',
                  label: 'คำนวณที่ดิน',
                  sub: 'ไร่-งาน-วา & ค่าโอน',
                },
                {
                  id: 'investor',
                  icon: 'fa-chart-line',
                  label: 'นักลงทุน Pro',
                  sub: 'พยากรณ์ 10 ปี & เทียบจุด',
                },
              ].map((cat) => {
                const isActive = sidebarSection === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      if (cat.id === 'investor' && role !== 'investor') {
                        onSelectRole('investor');
                      }
                      setSidebarSection(cat.id);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#65A30D] text-[#F4F7F2] border-[#A3E635] shadow-md ring-1 ring-[#A3E635]/60'
                        : 'bg-[#183D2B]/85 hover:bg-[#183D2B] text-[#F4F7F2]/85 border-[#16834A]/40 hover:border-[#A3E635]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs ${
                          isActive
                            ? 'bg-[#10231D]/40 text-[#A3E635]'
                            : 'bg-[#10231D] text-[#A3E635]'
                        }`}
                      >
                        <i className={`fa-solid ${cat.icon}`}></i>
                      </span>
                      {cat.id === 'investor' && role !== 'investor' && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#10231D]/70 text-[#A3E635] font-bold">
                          PRO
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold leading-tight">{cat.label}</div>
                      <div
                        className={`text-[10px] leading-tight mt-0.5 truncate ${
                          isActive ? 'text-[#F4F7F2]/90' : 'text-[#F4F7F2]/60'
                        }`}
                      >
                        {cat.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
            {valuationData && sidebarSection === 'valuation' && (
              <div className="bg-[#183D2B] rounded-2xl p-4 border border-[#16834A] shadow-lg space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A3E635] flex items-center gap-1">
                      <i className="fa-solid fa-bolt"></i>
                      LIGHTGBM AI VALUATION RESULT
                    </span>
                    <h3 className="text-sm font-bold text-[#F4F7F2] mt-0.5">
                      เขต{valuationData.location_context.district} ·{' '}
                      <span className="text-xs font-normal text-[#F4F7F2]/80">
                        {valuationData.location_context.urban_tier}
                      </span>
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#10231D] border border-[#A3E635] text-[#A3E635] text-xs font-extrabold">
                    เกรด {valuationData.valuation.location_grade} · WQS {valuationData.valuation.wqs_score}
                  </span>
                </div>

                {/* Dual Price Comparison Cards: Raw AI (2562) vs Adjusted Current (2569) (Mobile Non-Wrapping Fix!) */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Left: Raw AI Price (Base Year 2562) */}
                  <div className="bg-[#10231D] rounded-xl p-2.5 sm:p-3 border border-[#16834A]/60 flex flex-col justify-between min-w-0">
                    <div>
                      <span className="inline-block text-[9.5px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#183D2B] text-[#F4F7F2]/80">
                        ฐานข้อมูลปี พ.ศ. 2562
                      </span>
                      <div className="text-[11px] text-[#F4F7F2]/75 mt-1">
                        ราคาประเมิน AI ดิบ
                      </div>
                    </div>
                    <div className="mt-1.5">
                      <div className="flex items-baseline gap-1 whitespace-nowrap">
                        <span className="text-base sm:text-xl font-extrabold text-[#F4F7F2] tracking-tight">
                          ฿{price2562.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-normal text-[#F4F7F2]/60">/ตร.ว.</span>
                      </div>
                      <div className="text-[9.5px] sm:text-[10px] text-[#F4F7F2]/55 mt-0.5 truncate">
                        พยากรณ์ตรงจาก LightGBM
                      </div>
                    </div>
                  </div>

                  {/* Right: Adjusted Current Price (Year 2569) */}
                  <div className="bg-[#10231D] rounded-xl p-2.5 sm:p-3 border-2 border-[#A3E635] shadow-md flex flex-col justify-between relative min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9.5px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#65A30D] text-[#F4F7F2] whitespace-nowrap">
                          ปัจจุบัน พ.ศ. 2569
                        </span>
                        {infAdj && (
                          <span className="text-[9.5px] sm:text-[10px] font-extrabold text-[#A3E635] whitespace-nowrap">
                            +{infAdj.total_growth_pct}%
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#A3E635] font-semibold mt-1">
                        ราคาประเมินปรับปรุง
                      </div>
                    </div>
                    <div className="mt-1.5">
                      <div className="flex items-baseline gap-1 whitespace-nowrap">
                        <span className="text-base sm:text-xl font-extrabold text-[#A3E635] tracking-tight">
                          ฿{price2569.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-normal text-[#F4F7F2]/70">/ตร.ว.</span>
                      </div>
                      <div className="text-[9.5px] sm:text-[10px] text-[#F4F7F2]/75 mt-0.5 truncate">
                        รวมเงินเฟ้อ/เงินฝืด + ทำเล
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Inflation/Deflation & Appreciation Formula Breakdown (2562 -> 2569) */}
                {infAdj && (
                  <div className="bg-[#10231D]/90 rounded-xl border border-[#16834A]/50 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowInflationDetails(!showInflationDetails)}
                      className="w-full px-3 py-2 text-left text-[11px] font-bold text-[#A3E635] hover:bg-[#10231D] flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <i className="fa-solid fa-Scale-unbalanced-flip text-[#16834A]"></i>
                        <span>
                          สูตรคำนวณปรับค่า 2562 → 2569 (+฿{infAdj.total_growth_baht.toLocaleString()}/ตร.ว.)
                        </span>
                      </span>
                      <span className="text-[10px] text-[#F4F7F2]/70 flex items-center gap-1">
                        <span>{showInflationDetails ? 'ซ่อนตาราง' : 'ดูตารางรายปี'}</span>
                        <i className={`fa-solid ${showInflationDetails ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                      </span>
                    </button>

                    {showInflationDetails && (
                      <div className="p-3 border-t border-[#183D2B] space-y-2.5 text-[11px]">
                        <div className="p-2.5 rounded-xl bg-[#183D2B] border border-[#16834A]/40 space-y-1 text-left">
                          <div className="text-[11px] font-bold text-[#A3E635] flex items-center gap-1.5">
                            <i className="fa-solid fa-calculator"></i>
                            <span>วิธีคิดราคาปัจจุบัน (พ.ศ. 2569) แบบเข้าใจง่าย:</span>
                          </div>
                          <p className="text-[11px] text-[#F4F7F2]/90 leading-relaxed">
                            นำ <strong>ราคาประเมิน AI ตั้งต้นในปี 2562 (฿{price2562.toLocaleString()}/ตร.ว.)</strong> มาปรับเพิ่มแบบทบต้นต่อเนื่อง <strong>7 ปี (พ.ศ. 2563–2569)</strong> โดยในแต่ละปีจะบวก 2 ส่วนเข้าด้วยกัน คือ:
                          </p>
                          <div className="text-[10.5px] text-[#A3E635] font-semibold pl-2">
                            1) อัตราเงินเฟ้อ/เงินฝืดจริงของไทย (CPI) &nbsp;+&nbsp; 2) การเติบโตของทำเลและรถไฟฟ้า
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="bg-[#183D2B]/70 p-2 rounded-lg">
                            <div className="text-[#F4F7F2]/70">เงินเฟ้อ/เงินฝืดสะสม 7 ปี (CPI):</div>
                            <div className="font-bold text-[#F4F7F2] text-xs mt-0.5">
                              +{infAdj.cumulative_cpi_pct}%
                            </div>
                          </div>
                          <div className="bg-[#183D2B]/70 p-2 rounded-lg">
                            <div className="text-[#F4F7F2]/70">การเติบโตทำเล & รถไฟฟ้า:</div>
                            <div className="font-bold text-[#A3E635] text-xs mt-0.5">
                              +{infAdj.cumulative_land_appreciation_pct}%
                            </div>
                          </div>
                        </div>

                        <div className="max-h-44 overflow-y-auto rounded-lg border border-[#183D2B]">
                          <table className="w-full text-left text-[10px]">
                            <thead className="bg-[#183D2B] text-[#A3E635]">
                              <tr>
                                <th className="py-1.5 px-2">ปี พ.ศ.</th>
                                <th className="py-1.5 px-2 text-right">เงินเฟ้อ/ฝืด</th>
                                <th className="py-1.5 px-2 text-right">ทำเล</th>
                                <th className="py-1.5 px-2 text-right">ราคา/ตร.ว.</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#183D2B]">
                              {(infAdj.yearly_breakdown || []).map((row) => (
                                <tr
                                  key={row.year_be}
                                  className={
                                    row.year_be === 2569
                                      ? 'bg-[#65A30D]/25 font-bold text-[#A3E635]'
                                      : 'text-[#F4F7F2]/85'
                                  }
                                >
                                  <td className="py-1 px-2">
                                    {row.year_be}{' '}
                                    {row.cpi_pct < 0 && (
                                      <span className="text-[9px] text-cyan-400">(เงินฝืด)</span>
                                    )}
                                  </td>
                                  <td
                                    className={`py-1 px-2 text-right font-semibold ${
                                      row.cpi_pct < 0
                                        ? 'text-cyan-400'
                                        : row.cpi_pct >= 5
                                        ? 'text-amber-400'
                                        : ''
                                    }`}
                                  >
                                    {row.year_be === 2562
                                      ? 'ปีฐาน'
                                      : `${row.cpi_pct >= 0 ? '+' : ''}${row.cpi_pct}%`}
                                  </td>
                                  <td className="py-1 px-2 text-right">
                                    {row.year_be === 2562 ? '-' : `+${row.land_growth_pct}%`}
                                  </td>
                                  <td className="py-1 px-2 text-right font-bold">
                                    ฿{row.price_sqwah.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="bg-[#10231D]/80 p-2.5 rounded-xl border border-[#183D2B]">
                    <div className="text-[#F4F7F2]/60 flex items-center gap-1">
                      <i className="fa-solid fa-train-subway text-[#A3E635]"></i>
                      <span>รถไฟฟ้าใกล้สุด</span>
                    </div>
                    <div className="font-bold text-[#F4F7F2] truncate mt-0.5">
                      {valuationData.location_context.nearest_bts_name}
                    </div>
                    <div className="text-[#A3E635] font-semibold">
                      {valuationData.location_context.dist_bts_m.toLocaleString()} ม.
                    </div>
                  </div>

                  <div className="bg-[#10231D]/80 p-2.5 rounded-xl border border-[#183D2B]">
                    <div className="text-[#F4F7F2]/60 flex items-center gap-1">
                      <i className="fa-solid fa-road text-[#A3E635]"></i>
                      <span>ถนนสายหลัก</span>
                    </div>
                    <div className="font-bold text-[#F4F7F2] truncate mt-0.5">
                      {valuationData.location_context.nearest_road_name}
                    </div>
                    <div className="text-[#A3E635] font-semibold">
                      {valuationData.location_context.dist_road_m.toLocaleString()} ม.
                    </div>
                  </div>

                  <div className="bg-[#10231D]/80 p-2.5 rounded-xl border border-[#183D2B]">
                    <div className="text-[#F4F7F2]/60 flex items-center gap-1">
                      <i className="fa-solid fa-city text-[#A3E635]"></i>
                      <span>ผังเมืองรวม</span>
                    </div>
                    <div className="font-bold text-[#F4F7F2] mt-0.5">
                      โซน {valuationData.location_context.zoning_zone}
                    </div>
                    <div className="text-[#A3E635] font-semibold">
                      FAR {valuationData.location_context.zoning_far}:1
                    </div>
                  </div>
                </div>

                {/* Quick Next-Step Action Buttons inside Valuation Card */}
                <div className="pt-2 border-t border-[#16834A]/30 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSidebarSection('calculator')}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#10231D] hover:bg-[#65A30D] text-[#A3E635] hover:text-[#F4F7F2] border border-[#16834A]/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <i className="fa-solid fa-calculator"></i>
                    <span>คำนวณขนาดที่ดิน & ภาษี</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (role !== 'investor') {
                        onSelectRole('investor');
                      }
                      setSidebarSection('investor');
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#10231D] hover:bg-[#65A30D] text-[#A3E635] hover:text-[#F4F7F2] border border-[#16834A]/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <i className="fa-solid fa-chart-line"></i>
                    <span>วิเคราะห์นักลงทุน 10 ปี</span>
                  </button>
                </div>
              </div>
            )}

            {/* CATEGORY 2: THAI LAND AREA & PLOT CALCULATOR (Available in both Citizen & Investor modes) */}
            {sidebarSection === 'calculator' && valuationData && (
              <div className="space-y-3.5">
                <div className="bg-[#F4F7F2] text-[#10231D] rounded-2xl p-4 border-2 border-[#16834A] shadow-md space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#16834A]">
                        THAI LAND AREA & PLOT CALCULATOR
                      </span>
                      <h4 className="text-sm font-extrabold text-[#10231D]">
                        คำนวณขนาดที่ดิน (ไร่-งาน-ตารางวา) และราคารวม
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRaiInput(0);
                        setNganInput(0);
                        setSqwahInput(1);
                        if (valuationData) {
                          centerMapOnPoint(
                            valuationData.coordinates.lat,
                            valuationData.coordinates.lon,
                            21
                          );
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#183D2B] hover:bg-[#65A30D] text-[#A3E635] hover:text-[#F4F7F2] text-[11px] font-bold transition-all shrink-0"
                    >
                      <i className="fa-solid fa-magnifying-glass-plus mr-1"></i>
                      ซูมดูกรอบ 1 ตร.ว.
                    </button>
                  </div>

                  {polygonAreaInfo && (
                    <div className="p-2.5 rounded-xl bg-[#10231D] text-[#A3E635] text-xs font-bold flex items-center justify-between">
                      <span>
                        <i className="fa-solid fa-draw-polygon mr-1.5"></i>
                        ขนาดจากรูปที่วาด: {polygonAreaInfo.thai_text}
                      </span>
                      <span className="text-[#F4F7F2]/80">
                        ({polygonAreaInfo.area_sqm.toLocaleString()} ตร.ม.)
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-[#183D2B] mb-1">
                        จำนวนไร่ (Rai)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={raiInput}
                        onKeyDown={(e) => {
                          if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                        }}
                        onChange={(e) => {
                          const v = e.target.value === '' ? 0 : Number(e.target.value);
                          setRaiInput(Number.isFinite(v) && v >= 0 ? v : 0);
                        }}
                        className={`w-full px-3 py-1.5 rounded-xl bg-white border text-sm font-bold text-[#10231D] ${
                          raiInput < 0 ? 'border-red-500 ring-2 ring-red-500/30 text-red-600' : 'border-[#183D2B]/30'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#183D2B] mb-1">
                        จำนวนงาน (Ngan)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="3"
                        value={nganInput}
                        onKeyDown={(e) => {
                          if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                        }}
                        onChange={(e) => {
                          const v = e.target.value === '' ? 0 : Number(e.target.value);
                          setNganInput(Number.isFinite(v) && v >= 0 ? v : 0);
                        }}
                        className={`w-full px-3 py-1.5 rounded-xl bg-white border text-sm font-bold text-[#10231D] ${
                          nganInput < 0 ? 'border-red-500 ring-2 ring-red-500/30 text-red-600' : 'border-[#183D2B]/30'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#183D2B] mb-1">
                        ตารางวา (Sq.wah)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={sqwahInput}
                        onKeyDown={(e) => {
                          if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                        }}
                        onChange={(e) => {
                          const v = e.target.value === '' ? 0 : Number(e.target.value);
                          setSqwahInput(Number.isFinite(v) && v >= 0 ? v : 0);
                        }}
                        className={`w-full px-3 py-1.5 rounded-xl bg-white border text-sm font-bold text-[#10231D] ${
                          sqwahInput < 0 ? 'border-red-500 ring-2 ring-red-500/30 text-red-600' : 'border-[#183D2B]/30'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="bg-[#10231D] text-[#F4F7F2] rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#F4F7F2]/80">ฐานราคาที่ใช้คำนวณ:</span>
                      <div className="flex bg-[#183D2B] p-0.5 rounded-lg border border-[#16834A]/50 text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => setPriceBaseYear('2569')}
                          className={`px-2 py-1 rounded-md transition-all ${
                            priceBaseYear === '2569'
                              ? 'bg-[#65A30D] text-[#F4F7F2]'
                              : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                          }`}
                        >
                          ปัจจุบัน 2569
                        </button>
                        <button
                          type="button"
                          onClick={() => setPriceBaseYear('2562')}
                          className={`px-2 py-1 rounded-md transition-all ${
                            priceBaseYear === '2562'
                              ? 'bg-[#16834A] text-[#F4F7F2]'
                              : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                          }`}
                        >
                          ฐานปี 2562
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between text-xs text-[#F4F7F2]/80">
                      <span>เนื้อที่รวมทั้งหมด:</span>
                      <span className="font-bold text-[#A3E635]">
                        {totalCustomSqwah.toLocaleString()} ตารางวา ({(totalCustomSqwah * 4).toLocaleString()} ตร.ม.)
                      </span>
                    </div>

                    <div className="pt-1 border-t border-[#183D2B]">
                      <div className="text-xs text-[#F4F7F2]/75">
                        มูลค่าประเมินรวมทั้งแปลง ({priceBaseYear === '2569' ? 'ราคาปี พ.ศ. 2569' : 'ราคาดิบปี พ.ศ. 2562'})
                      </div>
                      <div className="text-2xl font-extrabold text-[#A3E635]">
                        ฿{totalPlotValue.toLocaleString(undefined, { maximumFractionDigits: 0 })} บาท
                      </div>
                      <div className="text-[11px] text-[#F4F7F2]/65 mt-0.5">
                        (เทียบ{priceBaseYear === '2569' ? 'ฐานปี 2562' : 'ราคาปี 2569'}: ฿
                        {(priceBaseYear === '2569' ? totalPlotValue2562 : totalPlotValue2569).toLocaleString(
                          undefined,
                          { maximumFractionDigits: 0 }
                        )}{' '}
                        บาท)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1 text-xs">
                    <div className="font-bold text-[#183D2B] flex items-center gap-1.5">
                      <i className="fa-solid fa-file-invoice-dollar text-[#16834A]"></i>
                      <span>ประมาณการค่าใช้จ่ายวันโอนกรรมสิทธิ์และภาษีที่ดิน</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-200">
                      <span className="text-gray-600">ค่าธรรมเนียมการโอน (2.0%):</span>
                      <span className="font-bold">
                        ฿{Math.round(totalPlotValue * 0.02).toLocaleString()} บาท
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-200">
                      <span className="text-gray-600">ค่าอากรแสตมป์ (0.5%):</span>
                      <span className="font-bold">
                        ฿{Math.round(totalPlotValue * 0.005).toLocaleString()} บาท
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-200">
                      <span className="text-gray-600">ภาษีที่ดินรายปี (ที่อยู่อาศัย 0.02%):</span>
                      <span className="font-bold text-[#16834A]">
                        ฿{Math.round(totalPlotValue * 0.0002).toLocaleString()} บาท/ปี
                      </span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-600">ภาษีที่ดินรายปี (พาณิชยกรรม/รกร้าง 0.3%):</span>
                      <span className="font-bold text-[#183D2B]">
                        ฿{Math.round(totalPlotValue * 0.003).toLocaleString()} บาท/ปี
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CATEGORY 3: INVESTOR PRO MODE VIEW */}
            {sidebarSection === 'investor' && (
              <div className="space-y-3">
                {role !== 'investor' ? (
                  <div className="bg-[#183D2B] rounded-2xl p-4 border-2 border-[#A3E635] text-xs space-y-2.5">
                    <div className="flex items-center gap-2 text-[#A3E635] font-extrabold text-sm">
                      <i className="fa-solid fa-lock"></i>
                      <span>หมวดเครื่องมือวิเคราะห์เชิงลึกสำหรับนักลงทุน (Investor Pro)</span>
                    </div>
                    <p className="text-[#F4F7F2]/80 leading-relaxed">
                      เข้าถึงการพยากรณ์ช่วงความเชื่อมั่นราคาที่ดินล่วงหน้า 10 ปี (Confidence Interval),
                      จำลองสถานการณ์เมกะโปรเจกต์ (What-If Simulator) และเปรียบเทียบศักยภาพทำเล 5 มิติ
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectRole('investor')}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-extrabold flex items-center justify-center gap-2 shadow-lg transition-all"
                    >
                      <i className="fa-solid fa-user-check"></i>
                      <span>เข้าสู่ระบบ / เปิดใช้งานโหมดนักลงทุน</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-4 gap-1 bg-[#183D2B] p-1 rounded-xl border border-[#16834A]/40 text-[11px] font-bold">
                  {[
                    { id: 'insights', label: 'วิเคราะห์ & 10 ปี', icon: 'fa-chart-line' },
                    { id: 'whatif', label: 'จำลอง What-If', icon: 'fa-sliders' },
                    { id: 'compare', label: 'เทียบทำเล', icon: 'fa-scale-balanced' },
                    { id: 'screener', label: 'คัดกรอง & พอร์ต', icon: 'fa-gem' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setInvestorTab(t.id);
                        if (t.id === 'compare') {
                          handleSelectDrawTool('compare');
                          if (comparePins.length === 0) handleLoadSampleComparison();
                        }
                      }}
                      className={`py-2 px-1 rounded-lg flex flex-col items-center gap-1 transition-all ${
                        investorTab === t.id
                          ? 'bg-[#65A30D] text-[#F4F7F2] shadow'
                          : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                      }`}
                    >
                      <i className={`fa-solid ${t.icon} text-[#A3E635]`}></i>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                {saveSuccessMsg && (
                  <div className="p-2.5 rounded-xl bg-[#16834A] text-[#F4F7F2] text-xs font-bold flex items-center gap-2">
                    <i className="fa-solid fa-circle-check text-[#A3E635]"></i>
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}

                {investorTab === 'insights' && valuationData && (
                  <div className="space-y-3">
                    <div className="bg-[#183D2B] rounded-xl p-3.5 border border-[#16834A]/50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-[#F4F7F2]/70">
                            เทียบราคาประเมินราชการเดิม (฿
                            {valuationData.valuation.official_price_sqwah.toLocaleString()}/ตร.ว.)
                          </div>
                          <div className="text-sm font-bold text-[#A3E635]">
                            ส่วนต่างศักยภาพทำเล:{' '}
                            {valuationData.valuation.valuation_upside_baht >= 0 ? '+' : ''}
                            ฿{valuationData.valuation.valuation_upside_baht.toLocaleString()} (
                            {valuationData.valuation.valuation_upside_pct}%)
                          </div>
                        </div>
                        <button
                          onClick={handleSaveCurrentToWatchlist}
                          className="px-3 py-1.5 rounded-lg bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-xs font-bold flex items-center gap-1.5 shadow"
                        >
                          <i className="fa-solid fa-bookmark text-[#A3E635]"></i>
                          <span>บันทึกเข้าพอร์ต</span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-[#F4F7F2] text-[#10231D] rounded-2xl p-4 border-2 border-[#16834A] space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#16834A]">
                            FUTURE PRICE CONFIDENCE INTERVAL (1–10 YEARS)
                          </span>
                          <h4 className="text-sm font-extrabold text-[#10231D]">
                            คาดการณ์ช่วงราคาที่ดินในอนาคต 3, 5 และ 10 ปี
                          </h4>
                          <div className="text-[11px] text-[#183D2B] font-semibold mt-0.5">
                            📌 คำนวณจากฐาน <span className="text-[#16834A] underline">ราคาปรับปรุงปี 2569</span> (฿{price2569.toLocaleString()}/ตร.ว.) ± ความผันผวนตลาด (σ = 1.5%)
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-[#10231D] text-[#A3E635] text-xs font-bold shrink-0">
                          Base CAGR +{valuationData.investor_analytics.future_forecast.annual_cagr_pct}%/ปี
                        </span>
                      </div>

                      {/* การ์ดแสดงช่วงราคาความผันผวน (Confidence Interval: Conservative - Optimistic + Base Case) */}
                      <div className="space-y-2">
                        {[
                          { key: '3', label: 'อีก 3 ปี (พ.ศ. 2572)', fallbackPrice: valuationData.investor_analytics.future_forecast.price_in_3_years, isDark: false },
                          { key: '5', label: 'อีก 5 ปี (พ.ศ. 2574)', fallbackPrice: valuationData.investor_analytics.future_forecast.price_in_5_years, isDark: false },
                          { key: '10', label: 'อีก 10 ปี (พ.ศ. 2579)', fallbackPrice: valuationData.investor_analytics.future_forecast.price_in_10_years, isDark: true },
                        ].map((h) => {
                          const ciObj = valuationData.investor_analytics.future_forecast.confidence_intervals?.[h.key];
                          const tNum = Number(h.key);
                          const baseG = (valuationData.investor_analytics.future_forecast.annual_cagr_pct || 5.5) / 100;
                          const spread = 0.015 * Math.sqrt(tNum / 5.0);
                          const pLow =
                            ciObj?.price_low ||
                            Math.round((price2569 * Math.pow(1 + Math.max(0, baseG - spread), tNum)) / 100) * 100;
                          const pBase = ciObj?.price_base || h.fallbackPrice;
                          const pHigh =
                            ciObj?.price_high ||
                            Math.round((price2569 * Math.pow(1 + baseG + spread, tNum)) / 100) * 100;
                          const pctLow =
                            ciObj?.pct_low ??
                            Number((((pLow - price2569) / Math.max(1, price2569)) * 100).toFixed(1));
                          const pctHigh =
                            ciObj?.pct_high ??
                            Number((((pHigh - price2569) / Math.max(1, price2569)) * 100).toFixed(1));

                          return (
                            <div
                              key={h.key}
                              className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 ${
                                h.isDark
                                  ? 'bg-[#10231D] text-[#F4F7F2] border-[#16834A]'
                                  : 'bg-white text-[#10231D] border-gray-200'
                              }`}
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-xs font-extrabold ${
                                      h.isDark ? 'text-[#A3E635]' : 'text-[#183D2B]'
                                    }`}
                                  >
                                    {h.label}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      h.isDark
                                        ? 'bg-[#183D2B] text-[#A3E635]'
                                        : 'bg-[#F4F7F2] text-[#16834A]'
                                    }`}
                                  >
                                    +{pctLow}% ถึง +{pctHigh}% จากปี 69
                                  </span>
                                </div>
                                <div
                                  className={`text-[11px] mt-0.5 ${
                                    h.isDark ? 'text-[#F4F7F2]/75' : 'text-gray-600'
                                  }`}
                                >
                                  ค่ากลาง (Base Case):{' '}
                                  <strong className={h.isDark ? 'text-[#F4F7F2]' : 'text-[#10231D]'}>
                                    ฿{pBase.toLocaleString()} /ตร.ว.
                                  </strong>
                                </div>
                              </div>

                              <div className="sm:text-right">
                                <div className="text-[10px] opacity-75">ช่วงราคาคาดการณ์ (ต่ำสุด – สูงสุด)</div>
                                <div
                                  className={`text-sm sm:text-base font-extrabold whitespace-nowrap ${
                                    h.isDark ? 'text-[#A3E635]' : 'text-[#16834A]'
                                  }`}
                                >
                                  ฿{pLow.toLocaleString()} – ฿{pHigh.toLocaleString()}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-[#183D2B] rounded-2xl p-4 border border-[#16834A]/50 space-y-2.5">
                      <div className="text-xs font-bold text-[#A3E635] flex items-center gap-1.5">
                        <i className="fa-solid fa-magnifying-glass-chart"></i>
                        <span>วิเคราะห์น้ำหนักปัจจัยที่ส่งผลต่อราคาแปลงนี้ (Explainable AI)</span>
                      </div>
                      {valuationData.investor_analytics.factor_contributions.map((fc) => (
                        <div
                          key={fc.factor}
                          className="bg-[#10231D] p-3 rounded-xl border border-[#16834A]/30 flex items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#F4F7F2]">{fc.factor}</div>
                            <div className="text-[11px] text-[#F4F7F2]/70">{fc.value_display}</div>
                          </div>
                          <div
                            className={`font-extrabold text-sm shrink-0 ${
                              fc.impact_baht >= 0 ? 'text-[#A3E635]' : 'text-amber-400'
                            }`}
                          >
                            {fc.impact_baht >= 0 ? '+' : ''}
                            {fc.impact_baht.toLocaleString()} บ.
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {investorTab === 'whatif' && valuationData && (
                  <div className="bg-[#F4F7F2] text-[#10231D] rounded-2xl p-4 border-2 border-[#16834A] space-y-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#16834A]">
                        LIGHTGBM REAL-TIME WHAT-IF SIMULATOR
                      </span>
                      <h4 className="text-base font-extrabold text-[#10231D]">
                        จำลองราคาที่ดินเมื่อโครงสร้างพื้นฐานหรือผังเมืองเปลี่ยนไป
                      </h4>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between font-bold mb-1">
                          <span>1. หากมีสถานีรถไฟฟ้าสายใหม่ห่างจากแปลง:</span>
                          <span className="text-[#16834A]">{whatIfParams.new_dist_bts_m} เมตร</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="3000"
                          step="50"
                          value={whatIfParams.new_dist_bts_m}
                          onChange={(e) =>
                            setWhatIfParams({ ...whatIfParams, new_dist_bts_m: Number(e.target.value) })
                          }
                          className="w-full accent-[#65A30D]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between font-bold mb-1">
                          <span>2. หากตัดถนนสายหลักผ่านในระยะ:</span>
                          <span className="text-[#16834A]">{whatIfParams.new_dist_road_m} เมตร</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="1500"
                          step="10"
                          value={whatIfParams.new_dist_road_m}
                          onChange={(e) =>
                            setWhatIfParams({ ...whatIfParams, new_dist_road_m: Number(e.target.value) })
                          }
                          className="w-full accent-[#65A30D]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between font-bold mb-1">
                          <span>3. หากปรับผังเมืองรวมเพิ่มค่า FAR เป็น:</span>
                          <span className="text-[#16834A]">FAR {whatIfParams.new_zoning_far}:1</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          step="0.5"
                          value={whatIfParams.new_zoning_far}
                          onChange={(e) =>
                            setWhatIfParams({ ...whatIfParams, new_zoning_far: Number(e.target.value) })
                          }
                          className="w-full accent-[#65A30D]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between font-bold mb-1">
                          <span>4. ระยะเวลาถือครองไปในอนาคต:</span>
                          <span className="text-[#16834A]">+{whatIfParams.years_ahead} ปี</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          step="1"
                          value={whatIfParams.years_ahead}
                          onChange={(e) =>
                            setWhatIfParams({ ...whatIfParams, years_ahead: Number(e.target.value) })
                          }
                          className="w-full accent-[#65A30D]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRunWhatIf}
                      className="w-full py-3 rounded-xl bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-wand-magic-sparkles text-[#A3E635]"></i>
                      <span>คำนวณราคาจำลองด้วย LightGBM ทันที</span>
                    </button>

                    {whatIfResult && (
                      <div className="bg-[#10231D] text-[#F4F7F2] rounded-xl p-4 space-y-2 border border-[#A3E635]">
                        <div className="text-[11px] font-bold text-[#A3E635]">
                          ผลลัพธ์การจำลองสถานการณ์ (What-If Simulation Result)
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <div className="text-[#F4F7F2]/70">ราคาประเมินปัจจุบัน</div>
                            <div className="text-base font-bold">
                              ฿{whatIfResult.baseline_price_sqwah.toLocaleString()}/ตร.ว.
                            </div>
                          </div>
                          <div>
                            <div className="text-[#A3E635]">ราคาประเมินหลังจำลอง</div>
                            <div className="text-xl font-extrabold text-[#A3E635]">
                              ฿{whatIfResult.simulated_price_sqwah.toLocaleString()}/ตร.ว.
                            </div>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-[#183D2B] flex justify-between items-center text-xs">
                          <span>ส่วนต่างมูลค่าที่เปลี่ยนแปลง:</span>
                          <span className="font-extrabold text-[#A3E635]">
                            {whatIfResult.price_diff_baht >= 0 ? '+' : ''}
                            ฿{whatIfResult.price_diff_baht.toLocaleString()} ({whatIfResult.price_diff_pct}%)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {investorTab === 'compare' && (
                  <div className="space-y-3">
                    <div className="bg-[#183D2B] rounded-xl p-3.5 border border-[#16834A]/50 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#A3E635]">
                          ⚖️ เปรียบเทียบทำเล 2–3 หมุดบนแผนที่
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={handleLoadSampleComparison}
                            className="px-2.5 py-1 rounded-lg bg-[#65A30D] hover:bg-[#16834A] text-[#F4F7F2] text-[11px] font-bold transition-all"
                          >
                            โหลด 3 ทำเลตัวอย่าง
                          </button>
                          <button
                            type="button"
                            onClick={handleClearComparePins}
                            className="px-2.5 py-1 rounded-lg bg-[#10231D] hover:bg-red-900/50 text-[#F4F7F2]/80 text-[11px] transition-all"
                          >
                            ล้างหมุด
                          </button>
                        </div>
                      </div>

                      {/* แท็บสลับมุมมองในโหมดเทียบทำเล: กราฟเรดาร์ + การ์ดรายละเอียด / เฉพาะการ์ดรายละเอียดเชิงลึก */}
                      <div className="grid grid-cols-3 gap-1 bg-[#10231D] p-1 rounded-xl border border-[#16834A]/40 text-[11px] font-bold">
                        {[
                          { id: 'all', label: '📊 เรดาร์ + รายละเอียด' },
                          { id: 'table', label: '📋 การ์ดเทียบ 5 มิติ' },
                          { id: 'radar', label: '🕸️ เฉพาะกราฟเรดาร์' },
                        ].map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setCompareSubTab(st.id)}
                            className={`py-1.5 px-2 rounded-lg transition-all ${
                              compareSubTab === st.id
                                ? 'bg-[#65A30D] text-[#F4F7F2] shadow'
                                : 'text-[#F4F7F2]/70 hover:text-[#A3E635]'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {compareResult && compareResult.items && compareResult.items.length > 0 && (
                      <>
                        {compareResult.recommended_winner && (
                          <div className="p-3 rounded-xl bg-[#65A30D]/30 border border-[#A3E635] text-xs flex items-center gap-2">
                            <i className="fa-solid fa-trophy text-[#A3E635] text-base"></i>
                            <div className="font-bold text-[#A3E635]">
                              ทำเลที่คุ้มค่าแก่การลงทุนสูงสุด: {compareResult.recommended_winner}
                            </div>
                          </div>
                        )}

                        {(compareSubTab === 'all' || compareSubTab === 'radar') && (
                          <RadarChartSVG items={compareResult.items} />
                        )}

                        {/* การ์ดเปรียบเทียบรายละเอียดเชิงลึกของแต่ละหมุดแบบเต็มความกว้าง (Full-Width Vertical Cards — ไม่ล้นจอ 100%) */}
                        {(compareSubTab === 'all' || compareSubTab === 'table') && (
                          <div className="space-y-3">
                            {compareResult.items.map((it, idx) => {
                              const pinColors = ['#A3E635', '#38bdf8', '#f59e0b'];
                              const accentColor = pinColors[idx % 3];
                              const isWinner = compareResult.recommended_winner === it.label;

                              const btsM = Math.round(Number(it.dist_bts_m || 0));
                              const btsDisp =
                                btsM >= 1000
                                  ? `${(btsM / 1000).toFixed(2)} กม. (${btsM.toLocaleString()} ม.)`
                                  : `${btsM.toLocaleString()} เมตร`;

                              const roadM = Math.round(Number(it.dist_road_m || 0));
                              const roadDisp =
                                roadM >= 1000
                                  ? `${(roadM / 1000).toFixed(2)} กม. (${roadM.toLocaleString()} ม.)`
                                  : `${roadM.toLocaleString()} เมตร`;

                              const sTransit = it.radar_metrics?.['ระบบราง (Transit)'] || 0;
                              const sRoad = it.radar_metrics?.['ถนนหลัก (Road)'] || 0;
                              const sFar = it.radar_metrics?.['ศักยภาพผังเมือง (FAR)'] || 0;
                              const sWqs = it.radar_metrics?.['เกรดทำเลรวม (WQS)'] || it.wqs_score || 0;
                              const sValue = it.radar_metrics?.['ความคุ้มค่าลงทุน (Value)'] || 0;

                              return (
                                <div
                                  key={it.label}
                                  className="bg-[#183D2B] rounded-2xl p-3.5 border-2 transition-all space-y-2.5 shadow-lg"
                                  style={{
                                    borderColor: isWinner ? accentColor : 'rgba(22, 131, 74, 0.45)',
                                  }}
                                >
                                  {/* Header ของการ์ดหมุด: ชื่อหมุด + เขต + ราคาประเมินปี 2569 */}
                                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#10231D]">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span
                                          className="w-3 h-3 rounded-full inline-block shrink-0 shadow"
                                          style={{ backgroundColor: accentColor }}
                                        />
                                        <span className="font-extrabold text-xs sm:text-sm text-[#F4F7F2]">
                                          {it.label}
                                        </span>
                                        {isWinner && (
                                          <span className="px-2 py-0.5 rounded-full bg-[#65A30D] text-[#A3E635] text-[10px] font-extrabold border border-[#A3E635]">
                                            🏆 แนะนำอันดับ 1
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-[#F4F7F2]/75 mt-0.5">
                                        เขต{it.district} · เกรดทำเล{' '}
                                        <strong className="text-[#A3E635]">{it.location_grade}</strong> (WQS{' '}
                                        {it.wqs_score}/100)
                                      </div>
                                    </div>

                                    <div className="text-right shrink-0">
                                      <div className="text-sm sm:text-base font-extrabold text-[#A3E635]">
                                        ฿{it.predicted_price_sqwah.toLocaleString()}
                                        <span className="text-[10px] font-normal text-[#F4F7F2]/70"> /ตร.ว.</span>
                                      </div>
                                      <div className="text-[10px] text-[#F4F7F2]/60">
                                        ฐานปี 62: ฿{(it.raw_price_2562_sqwah || it.predicted_price_sqwah).toLocaleString()}
                                      </div>
                                    </div>
                                  </div>

                                  {/* รายละเอียด 5 มิติจากกราฟเรดาร์ พร้อมหลอดคะแนนและระยะทางจริง (เมตร / กม.) */}
                                  <div className="space-y-2 text-[11px]">
                                    {/* มิติที่ 1: ระบบราง (Transit) */}
                                    <div className="bg-[#10231D]/80 p-2 rounded-xl space-y-1">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-[#F4F7F2]">
                                          🚆 1. ระบบราง: <span className="text-[#A3E635]">{it.nearest_bts_name}</span>
                                        </span>
                                        <span className="font-extrabold text-[#A3E635] shrink-0">
                                          {sTransit} / 100
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between text-[10.5px] text-[#F4F7F2]/75">
                                        <span>ระยะห่างจากสถานีรถไฟฟ้า:</span>
                                        <strong className="text-[#F4F7F2]">{btsDisp}</strong>
                                      </div>
                                      <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
                                        <div
                                          className="h-full rounded-full"
                                          style={{ width: `${Math.min(100, sTransit)}%`, backgroundColor: accentColor }}
                                        />
                                      </div>
                                    </div>

                                    {/* มิติที่ 2: ถนนหลัก (Road) */}
                                    <div className="bg-[#10231D]/80 p-2 rounded-xl space-y-1">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-[#F4F7F2]">
                                          🛣️ 2. ถนนหลัก: <span className="text-[#A3E635]">{it.nearest_road_name}</span>
                                        </span>
                                        <span className="font-extrabold text-[#A3E635] shrink-0">
                                          {sRoad} / 100
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between text-[10.5px] text-[#F4F7F2]/75">
                                        <span>ระยะห่างจากถนนสายหลัก:</span>
                                        <strong className="text-[#F4F7F2]">{roadDisp}</strong>
                                      </div>
                                      <div className="w-full h-1.5 bg-[#183D2B] rounded-full overflow-hidden">
                                        <div
                                          className="h-full rounded-full"
                                          style={{ width: `${Math.min(100, sRoad)}%`, backgroundColor: accentColor }}
                                        />
                                      </div>
                                    </div>

                                    {/* มิติที่ 3, 4, 5 ใน Grid 3 ช่องกระชับ อ่านง่าย ไม่ล้นขอบ */}
                                    <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                                      <div className="bg-[#10231D]/80 p-2 rounded-xl">
                                        <div className="text-[10px] text-[#F4F7F2]/65">🏙️ 3. ผังเมือง FAR</div>
                                        <div className="font-bold text-[#F4F7F2] mt-0.5">
                                          โซน {it.zoning_zone} (FAR {it.zoning_far})
                                        </div>
                                        <div className="text-[10px] font-extrabold text-[#A3E635]">
                                          คะแนน {sFar}/100
                                        </div>
                                      </div>

                                      <div className="bg-[#10231D]/80 p-2 rounded-xl">
                                        <div className="text-[10px] text-[#F4F7F2]/65">⭐ 4. เกรดทำเล WQS</div>
                                        <div className="font-bold text-[#F4F7F2] mt-0.5">
                                          เกรด {it.location_grade}
                                        </div>
                                        <div className="text-[10px] font-extrabold text-[#A3E635]">
                                          คะแนน {sWqs}/100
                                        </div>
                                      </div>

                                      <div className="bg-[#10231D]/80 p-2 rounded-xl">
                                        <div className="text-[10px] text-[#F4F7F2]/65">📈 5. ความคุ้มค่า</div>
                                        <div className="font-bold text-[#F4F7F2] mt-0.5">
                                          +{it.annual_cagr_pct}%/ปี
                                        </div>
                                        <div className="text-[10px] font-extrabold text-[#A3E635]">
                                          คะแนน {sValue}/100
                                        </div>
                                      </div>
                                    </div>

                                    {/* แถบสรุปราคาคาดการณ์อีก 5 ปี + ปุ่มบินไปดูหมุด */}
                                    <div className="flex items-center justify-between pt-1 text-[10.5px] text-[#F4F7F2]/80">
                                      <span>
                                        พยากรณ์อีก 5 ปี (พ.ศ. 2574):{' '}
                                        <strong className="text-[#A3E635]">
                                          ฿{(it.price_in_5_years || 0).toLocaleString()}/ตร.ว.
                                        </strong>
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => centerMapOnPoint(it.lat, it.lon, 16)}
                                        className="px-2 py-0.5 rounded bg-[#10231D] hover:bg-[#65A30D] text-[#A3E635] hover:text-[#F4F7F2] font-bold transition-all"
                                      >
                                        📍 ซูมดูหมุดนี้
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {investorTab === 'screener' && (
                  <div className="space-y-4">
                    <div className="bg-[#F4F7F2] text-[#10231D] rounded-2xl p-4 border-2 border-[#16834A] space-y-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#16834A]">
                          SMART UNDERVALUED LAND SCREENER
                        </span>
                        <h4 className="text-sm font-extrabold text-[#10231D]">
                          คัดกรองทำเลศักยภาพสูงที่ราคาต่ำกว่าตลาด
                        </h4>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="block font-bold mb-1">งบสูงสุด ปี 69 (บาท/ตร.ว.)</label>
                          <input
                            type="number"
                            min="1"
                            value={screenerFilter.max_price_sqwah}
                            onKeyDown={(e) => {
                              if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                            }}
                            onChange={(e) =>
                              setScreenerFilter({
                                ...screenerFilter,
                                max_price_sqwah: e.target.value === '' ? '' : Number(e.target.value),
                              })
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg bg-white border font-bold focus:outline-none ${
                              screenerFilter.max_price_sqwah === '' ||
                              Number(screenerFilter.max_price_sqwah) <= 0
                                ? 'border-red-500 ring-2 ring-red-500/30 text-red-600'
                                : 'border-gray-300 text-[#10231D]'
                            }`}
                          />
                          {(screenerFilter.max_price_sqwah === '' ||
                            Number(screenerFilter.max_price_sqwah) <= 0) && (
                            <p className="text-[10px] text-red-600 font-semibold mt-1">
                              กรุณากรอกงบมากกว่า 0 บาท
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block font-bold mb-1">ห่าง BTS ไม่เกิน (เมตร)</label>
                          <input
                            type="number"
                            min="0"
                            value={screenerFilter.max_dist_bts_m}
                            onKeyDown={(e) => {
                              if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                            }}
                            onChange={(e) =>
                              setScreenerFilter({
                                ...screenerFilter,
                                max_dist_bts_m: e.target.value === '' ? '' : Number(e.target.value),
                              })
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg bg-white border font-bold focus:outline-none ${
                              screenerFilter.max_dist_bts_m === '' ||
                              Number(screenerFilter.max_dist_bts_m) < 0
                                ? 'border-red-500 ring-2 ring-red-500/30 text-red-600'
                                : 'border-gray-300 text-[#10231D]'
                            }`}
                          />
                          {(screenerFilter.max_dist_bts_m === '' ||
                            Number(screenerFilter.max_dist_bts_m) < 0) && (
                            <p className="text-[10px] text-red-600 font-semibold mt-1">
                              ระยะห่างต้องไม่ติดลบ
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={
                          screenerFilter.max_price_sqwah === '' ||
                          Number(screenerFilter.max_price_sqwah) <= 0 ||
                          screenerFilter.max_dist_bts_m === '' ||
                          Number(screenerFilter.max_dist_bts_m) < 0
                        }
                        onClick={handleRunScreener}
                        className="w-full py-2 rounded-xl bg-[#183D2B] hover:bg-[#65A30D] disabled:bg-gray-400 disabled:cursor-not-allowed text-[#F4F7F2] font-bold text-xs transition-all"
                      >
                        <i className="fa-solid fa-filter mr-1.5 text-[#A3E635]"></i>
                        ค้นหาแปลงที่ดินน่าลงทุน ({screenerItems.length} แปลง)
                      </button>

                      <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                        {screenerItems.length === 0 ? (
                          <div className="p-3 rounded-xl bg-white border border-dashed border-gray-300 text-center text-xs text-gray-500">
                            ไม่พบแปลงที่ดินที่ตรงทั้งเงื่อนไขงบสูงสุดและระยะห่าง BTS ลองปรับเพิ่มงบหรือระยะห่างดูนะครับ
                          </div>
                        ) : (
                          screenerItems.slice(0, 6).map((op) => (
                            <button
                              key={op.sheet_code}
                              type="button"
                              onClick={() => {
                                centerMapOnPoint(op.lat, op.lon, 17);
                                handlePinValuation(op.lat, op.lon, null, 'ทั้งหมด', true);
                              }}
                              className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-[#10231D] hover:text-[#F4F7F2] border border-gray-200 transition-all flex items-center justify-between text-xs group"
                            >
                              <div>
                                <div className="font-bold">
                                  เขต{op.district} · ระวาง {op.sheet_code}
                                </div>
                                <div className="text-[10px] opacity-75">
                                  ใกล้ {op.nearest_bts_name} ({op.dist_bts_m} ม.)
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-extrabold text-[#16834A] group-hover:text-[#A3E635]">
                                  AI ปี 69: ฿{op.ai_price_sqwah.toLocaleString()}
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="bg-[#183D2B] rounded-2xl p-4 border border-[#16834A]/50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#A3E635]">
                          พอร์ตที่ดินที่บันทึกไว้ ({watchlist.length})
                        </span>
                      </div>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {watchlist.map((w) => (
                          <div
                            key={w.id}
                            className="bg-[#10231D] p-2.5 rounded-xl border border-[#16834A]/30 text-xs flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                centerMapOnPoint(w.latitude, w.longitude, 17);
                                handlePinValuation(w.latitude, w.longitude, null, 'ทั้งหมด', true);
                              }}
                              className="text-left flex-1"
                            >
                              <div className="font-bold text-[#F4F7F2]">{w.title}</div>
                              <div className="text-[11px] text-[#A3E635]">
                                ฿{w.predicted_price_sqwah.toLocaleString()}/ตร.ว.
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteWatchlist(w.id)}
                              className="text-[#F4F7F2]/50 hover:text-red-400 px-2"
                            >
                              <i className="fa-solid fa-trash-can"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                  </>
                )}
              </div>
            )}

            {/* LEGAL DISCLAIMER FOOTER (Placed at the bottom of the valuation sidebar per valuation_feedback_and_specs.md) */}
            {valuationData && (
              <div className="bg-[#183D2B]/80 rounded-xl p-3 border border-[#16834A]/40 text-[11px] text-[#F4F7F2]/75 leading-relaxed space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#A3E635] flex items-center gap-1.5">
                    <i className="fa-solid fa-scale-balanced"></i>
                    <span>หมายเหตุและข้อจำกัดความรับผิดชอบ</span>
                  </span>
                  <button
                    type="button"
                    onClick={showFullLegalDisclaimerModal}
                    className="px-2 py-0.5 rounded bg-[#10231D] hover:bg-[#65A30D] text-[#A3E635] hover:text-[#F4F7F2] text-[10px] font-bold flex items-center gap-1 transition-all shrink-0"
                    title="คลิกเพื่ออ่านข้อจำกัดความรับผิดชอบฉบับเต็ม"
                  >
                    <i className="fa-solid fa-circle-info"></i>
                    <span>รายละเอียดเต็ม</span>
                  </button>
                </div>
                <p>
                  ตัวเลขดังกล่าวเป็นการประมาณการทางสถิติด้วยแบบจำลอง AI โดยอ้างอิงจากข้อมูลฐานในอดีต อัตราเงินเฟ้อ (CPI) และแนวโน้มการพัฒนาทำเล ภายใต้สมมติฐานสภาพเศรษฐกิจปกติ{' '}
                  <strong className="text-[#F4F7F2]">มิใช่ราคาประเมินราชการหรือราคาซื้อขายจริง</strong>{' '}
                  ผู้ใช้งานควรใช้ข้อมูลนี้เพื่อประกอบการตัดสินใจเบื้องต้นเท่านั้น
                </p>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* ================================================================== */}
      {/* MAIN INTERACTIVE GIS MAP VIEWPORT (No Overlapping Toolbars!)       */}
      {/* ================================================================== */}
      <div className="flex-1 relative h-full">
        {/* Map Canvas */}
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* TOP-LEFT: Button to Expand Left Sidebar (when collapsed) + Active Tool Guidance */}
        <div className="absolute top-2.5 left-2.5 z-[500] flex items-center gap-2 max-w-[55%] sm:max-w-[65%]">
          {!isSidebarOpen && (
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#10231D]/95 hover:bg-[#65A30D] text-[#F4F7F2] border-2 border-[#A3E635] shadow-2xl text-xs font-extrabold flex items-center gap-1.5 transition-all shrink-0"
            >
              <i className="fa-solid fa-angles-right text-[#A3E635]"></i>
              <span>แผงประเมินราคา</span>
              {valuationData && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#183D2B] text-[#A3E635]">
                  ฿{valuationData.valuation.predicted_price_sqwah.toLocaleString()}/ตร.ว.
                </span>
              )}
            </button>
          )}

          <div className="bg-[#10231D]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#16834A] text-[11px] text-[#F4F7F2] shadow-lg hidden xl:flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff3b30] ring-2 ring-[#A3E635] shrink-0"></span>
            <span className="truncate">{drawToolHelpText[mapTool]}</span>
          </div>
        </div>

        {/* TOP-RIGHT: Mutual-Exclusive Quick Zoning Filter + Layer & Map Style Popover (Placed left of vertical controls so they never collide) */}
        <div className="absolute top-2.5 right-2.5 z-[520] flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
            {/* ปุ่มด่วนเปิด/ปิดสีผังเมืองรวม กทม. (FAR) */}
            <div className="flex items-center rounded-xl border-2 shadow-xl overflow-hidden bg-[#10231D]/95 border-[#16834A]">
              <button
                type="button"
                onClick={() => handleToggleZoning()}
                className={`px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all ${
                  showZoningLayer
                    ? 'bg-[#65A30D] text-[#F4F7F2]'
                    : 'hover:bg-[#183D2B] text-[#F4F7F2]'
                }`}
                title="เปิด/ปิดการแสดงสีผังเมืองรวม กทม. และค่า FAR บนแผนที่"
              >
                <i className="fa-solid fa-palette text-[#A3E635]"></i>
                <span className="hidden sm:inline">สีผังเมือง</span>
                <span>FAR</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] ${
                    showZoningLayer ? 'bg-[#10231D] text-[#A3E635]' : 'bg-[#183D2B] text-[#F4F7F2]/60'
                  }`}
                >
                  {showZoningLayer ? 'ON' : 'OFF'}
                </span>
              </button>
              {showZoningLayer && (
                <button
                  type="button"
                  onClick={() => {
                    setIsZoningFilterOpen(!isZoningFilterOpen);
                    setIsLayerMenuOpen(false);
                  }}
                  className="px-2 py-1.5 bg-[#183D2B] hover:bg-[#16834A] text-[#A3E635] text-xs border-l border-[#16834A]/50"
                  title="เปิด/ซ่อนตัวกรองหมวดสีผังเมือง"
                >
                  <i className={`fa-solid ${isZoningFilterOpen ? 'fa-chevron-up' : 'fa-filter'}`}></i>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !isLayerMenuOpen;
                setIsLayerMenuOpen(next);
                if (next) setIsZoningFilterOpen(false);
              }}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#10231D]/95 hover:bg-[#183D2B] text-[#F4F7F2] border-2 border-[#16834A] shadow-xl text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <i className="fa-solid fa-layer-group text-[#A3E635]"></i>
              <span className="hidden sm:inline">ชั้นข้อมูลแผนที่</span>
              <span className="inline sm:hidden">เลเยอร์</span>
              <i className={`fa-solid ${isLayerMenuOpen ? 'fa-chevron-up' : 'fa-chevron-down'} text-[#A3E635]`}></i>
            </button>
          </div>

          {/* แถบกรองหมวดสีผังเมืองรวม กทม. (แสดงเฉพาะเมื่อเปิดสีผังเมือง และกดเปิดแผ่นกรอง — ไม่ซ้อนกับเมนูชั้นข้อมูล) */}
          {showZoningLayer && isZoningFilterOpen && !isLayerMenuOpen && (
            <div className="bg-[#10231D]/95 backdrop-blur-md p-2.5 rounded-2xl border border-[#A3E635] shadow-2xl w-64 sm:w-72 space-y-2 text-[11px]">
              <div className="flex items-center justify-between text-[#A3E635] font-bold">
                <span>🎨 ตัวกรองสีผังเมืองรวม กทม. (FAR)</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsZoningFilterOpen(false)}
                    className="text-[#F4F7F2]/70 hover:text-white text-[10px]"
                  >
                    พับเก็บ ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleZoning(false)}
                    className="text-red-400 hover:text-red-300 text-[10px]"
                  >
                    ปิดสี ✕
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { id: 'all', label: 'แสดงทุกโซนสี', color: '#A3E635' },
                  { id: 'res_low', label: 'ย.1–4 (FAR 1–3)', color: '#facc15' },
                  { id: 'res_med', label: 'ย.5–7 (FAR 4–5)', color: '#f97316' },
                  { id: 'res_high', label: 'ย.8–10 (FAR 6–8)', color: '#b45309' },
                  { id: 'commercial', label: 'พ.1–5 (FAR 5–10)', color: '#ef4444' },
                  { id: 'agricultural', label: 'ก.1–5 (เกษตร)', color: '#22c55e' },
                  { id: 'industrial', label: 'อ.1–3 (อุตฯ)', color: '#a855f7' },
                  { id: 'government', label: 'ส./ทหาร (FAR 0)', color: '#3b82f6' },
                ].map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => handleSelectZoningFilter(z.id)}
                    className={`px-2 py-1 rounded-lg text-left flex items-center gap-1.5 font-semibold transition-all ${
                      zoningCategoryFilter === z.id
                        ? 'bg-[#65A30D] text-[#F4F7F2] ring-1 ring-[#A3E635]'
                        : 'bg-[#183D2B] text-[#F4F7F2]/80 hover:bg-[#16834A]/40'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0 border border-white/40"
                      style={{ backgroundColor: z.color }}
                    />
                    <span className="truncate">{z.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLayerMenuOpen && (
            <div className="bg-[#10231D]/95 backdrop-blur-md p-2.5 rounded-2xl border border-[#A3E635] shadow-2xl flex flex-col gap-1.5 text-xs w-60">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-bold text-[#A3E635] uppercase tracking-wider">
                  รูปแบบแผนที่พื้นหลัง
                </span>
                <button
                  type="button"
                  onClick={() => setIsLayerMenuOpen(false)}
                  className="text-[10px] text-[#F4F7F2]/60 hover:text-white"
                >
                  ปิด ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => toggleBaseMap('google_hybrid')}
                  className={`px-2 py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                    baseLayer === 'google_hybrid'
                      ? 'bg-[#65A30D] text-[#F4F7F2]'
                      : 'bg-[#183D2B] text-[#F4F7F2]/70'
                  }`}
                >
                  🛰️ ดาวเทียม+ถนน
                </button>
                <button
                  type="button"
                  onClick={() => toggleBaseMap('google_streets')}
                  className={`px-2 py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                    baseLayer === 'google_streets'
                      ? 'bg-[#65A30D] text-[#F4F7F2]'
                      : 'bg-[#183D2B] text-[#F4F7F2]/70'
                  }`}
                >
                  ⚡ แผนที่ถนน
                </button>
              </div>

              <div className="text-[10px] font-bold text-[#A3E635] uppercase tracking-wider px-1 pt-1 border-t border-[#183D2B]">
                เปิด/ปิดเลเยอร์บนแผนที่
              </div>

              <button
                type="button"
                onClick={() => handleToggleZoning()}
                className={`px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 ${
                  showZoningLayer ? 'bg-[#183D2B] text-[#A3E635] font-semibold' : 'text-[#F4F7F2]/50'
                }`}
              >
                <span>🎨 สีผังเมืองรวม กทม. (FAR)</span>
                <i className={`fa-solid ${showZoningLayer ? 'fa-toggle-on' : 'fa-toggle-off'}`}></i>
              </button>

              <button
                type="button"
                onClick={handleToggleBoundary}
                className={`px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 ${
                  showBoundaryLayer ? 'bg-[#183D2B] text-[#A3E635] font-semibold' : 'text-[#F4F7F2]/50'
                }`}
              >
                <span>🚧 เส้นปะขอบเขต 4 เขต</span>
                <i className={`fa-solid ${showBoundaryLayer ? 'fa-toggle-on' : 'fa-toggle-off'}`}></i>
              </button>

              <button
                type="button"
                onClick={handleToggleBts}
                className={`px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 ${
                  showBtsLayer ? 'bg-[#183D2B] text-[#A3E635]' : 'text-[#F4F7F2]/50'
                }`}
              >
                <span>🚆 สถานีรถไฟฟ้า (173)</span>
                <i className={`fa-solid ${showBtsLayer ? 'fa-toggle-on' : 'fa-toggle-off'}`}></i>
              </button>

              <button
                type="button"
                onClick={handleToggleParcels}
                className={`px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 ${
                  showParcelsLayer ? 'bg-[#183D2B] text-[#A3E635]' : 'text-[#F4F7F2]/50'
                }`}
              >
                <span>🔥 จุดตัวอย่างแปลงที่ดิน</span>
                <i className={`fa-solid ${showParcelsLayer ? 'fa-toggle-on' : 'fa-toggle-off'}`}></i>
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM-CENTER: LandsMaps-Style 6-Tool Drawing & Measurement Dock (Single horizontal scrollable bar, never overlaps right controls) */}
        {showDrawPalette && (
          <div className="absolute bottom-11 left-2.5 right-14 z-[490] flex justify-center pointer-events-none">
            <div className="pointer-events-auto bg-[#10231D]/95 backdrop-blur-md p-1.5 rounded-2xl border-2 border-[#16834A] shadow-2xl flex items-center gap-1 overflow-x-auto max-w-full">
              {[
                { id: 'pin', icon: 'fa-location-dot', label: 'ปักหมุด' },
                { id: 'ruler', icon: 'fa-ruler-combined', label: 'วัดระยะ' },
                { id: 'polygon', icon: 'fa-draw-polygon', label: 'วาดหลายเหลี่ยม' },
                { id: 'rectangle', icon: 'fa-vector-square', label: 'วาดสี่เหลี่ยม' },
                { id: 'circle', icon: 'fa-circle-dot', label: 'วาดวงกลม' },
                { id: 'compare', icon: 'fa-scale-balanced', label: 'เทียบทำเล' },
              ].map((tool) => {
                const active = mapTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (tool.id === 'compare') {
                        onSelectRole('investor');
                        setSidebarSection('investor');
                        setInvestorTab('compare');
                      } else if (['polygon', 'rectangle', 'circle'].includes(tool.id)) {
                        setSidebarSection('calculator');
                      }
                      handleSelectDrawTool(tool.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#65A30D] text-[#F4F7F2] shadow-lg ring-2 ring-[#A3E635]'
                        : 'bg-[#183D2B] text-[#F4F7F2]/85 hover:text-[#A3E635] hover:bg-[#16834A]/30'
                    }`}
                  >
                    <i className={`fa-solid ${tool.icon} ${active ? 'text-[#A3E635]' : ''}`}></i>
                    <span>{tool.label}</span>
                  </button>
                );
              })}

              <div className="h-5 w-[1px] bg-[#16834A]/40 mx-0.5 shrink-0" />
              <button
                type="button"
                onClick={handleUndoVertex}
                disabled={drawPoints.length === 0}
                className="px-2.5 py-1.5 rounded-xl bg-[#183D2B] hover:bg-[#16834A] disabled:opacity-40 text-[#F4F7F2] text-xs font-bold transition-all shrink-0"
                title="ย้อนกลับจุดล่าสุด (Undo)"
              >
                <i className="fa-solid fa-rotate-left"></i>
              </button>
              <button
                type="button"
                onClick={clearDrawingsOnly}
                className="px-2.5 py-1.5 rounded-xl bg-red-700/80 hover:bg-red-600 text-white text-xs font-bold transition-all flex items-center gap-1 whitespace-nowrap shrink-0"
                title="ยางลบล้างเส้นและกรอบที่วาดทั้งหมด"
              >
                <i className="fa-solid fa-eraser"></i>
                <span className="hidden sm:inline">ล้างเส้น</span>
              </button>
            </div>
          </div>
        )}

        {/* RIGHT VERTICAL CONTROLS (D-Value Style — Positioned cleanly on bottom-right) */}
        <div className="absolute bottom-11 right-2.5 z-[500] flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleZoomIn}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#A3E635] text-[#10231D] shadow-xl border border-gray-300 flex items-center justify-center text-sm font-bold transition-all"
            title="ซูมเข้า (สูงสุดระดับ 22)"
          >
            <i className="fa-solid fa-plus"></i>
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#A3E635] text-[#10231D] shadow-xl border border-gray-300 flex items-center justify-center text-sm font-bold transition-all"
            title="ซูมออก"
          >
            <i className="fa-solid fa-minus"></i>
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#A3E635] text-[#10231D] shadow-xl border border-gray-300 flex items-center justify-center text-sm transition-all"
            title="รีเซ็ตมุมมองแผนที่กลับสู่จุดกึ่งกลางเขต"
          >
            <i className="fa-regular fa-compass"></i>
          </button>
          <button
            type="button"
            onClick={handleLocateMe}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#A3E635] text-[#10231D] shadow-xl border border-gray-300 flex items-center justify-center text-sm transition-all"
            title="ค้นหาตำแหน่งปัจจุบันของฉัน (GPS)"
          >
            <i className="fa-solid fa-location-crosshairs"></i>
          </button>
          <button
            type="button"
            onClick={() => {
              clearDrawingsOnly();
              handleClearComparePins();
            }}
            className="w-9 h-9 rounded-full bg-white hover:bg-red-500 hover:text-white text-[#10231D] shadow-xl border border-gray-300 flex items-center justify-center text-sm transition-all"
            title="ถังขยะ: ล้างเส้นกรอบและหมุดเปรียบเทียบทั้งหมด"
          >
            <i className="fa-regular fa-trash-can"></i>
          </button>
          <button
            type="button"
            onClick={() => setShowDrawPalette(!showDrawPalette)}
            className={`w-9 h-9 rounded-full shadow-xl border flex items-center justify-center text-sm transition-all ${
              showDrawPalette
                ? 'bg-[#65A30D] text-[#F4F7F2] border-[#A3E635]'
                : 'bg-white text-[#10231D] border-gray-300'
            }`}
            title="เปิด/ปิดแถบเครื่องมือวาดกรอบด้านล่าง"
          >
            <i className="fa-solid fa-ruler-horizontal"></i>
          </button>
        </div>

        {/* BOTTOM GIS COORDINATE & ZOOM STATUS BAR */}
        <div className="absolute bottom-2 left-2.5 right-2.5 z-[480] pointer-events-none flex items-center justify-between gap-2">
          <div className="bg-[#10231D]/90 backdrop-blur-md px-2.5 py-1 rounded-xl border border-[#16834A]/50 text-[10px] sm:text-[11px] text-[#F4F7F2] flex items-center gap-2.5 shadow-lg max-w-full overflow-hidden">
            <span className="font-bold text-[#A3E635] whitespace-nowrap">
              <i className="fa-solid fa-crosshairs mr-1"></i>
              WGS84: {cursorCoords.lat}, {cursorCoords.lon}
            </span>
            <span className="text-[#F4F7F2]/80 whitespace-nowrap">Zoom: {currentZoom}/22</span>
            {valuationData && (
              <span className="hidden md:inline text-[#F4F7F2]/80 truncate">
                | UTM 47N X: {valuationData.coordinates.utm_easting.toLocaleString()} Y:{' '}
                {valuationData.coordinates.utm_northing.toLocaleString()} (ระวาง{' '}
                {valuationData.coordinates.sheet_code})
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
