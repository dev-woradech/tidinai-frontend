const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  const token = localStorage.getItem('tidinai_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errDetail = 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์';
    try {
      const data = await res.json();
      if (data.detail) errDetail = data.detail;
    } catch (_) {
      // ignore json parse error
    }
    throw new Error(errDetail);
  }
  return res.json();
}

export const api = {
  getOverview: () => request('/api/v1/overview'),
  getSpatialLayers: () => request('/api/v1/spatial/layers'),
  searchParcels: (query = '', district = '') =>
    request(`/api/v1/spatial/search?query=${encodeURIComponent(query)}&district=${encodeURIComponent(district)}`),
  valuatePin: (lat, lon, area_sqwah = 100, active_district = null) =>
    request('/api/v1/valuate/pin', {
      method: 'POST',
      body: JSON.stringify({ lat, lon, area_sqwah, active_district }),
    }),
  valuatePolygon: (coordinates, active_district = null) =>
    request('/api/v1/valuate/polygon', {
      method: 'POST',
      body: JSON.stringify({ coordinates, active_district }),
    }),
  simulateWhatIf: (payload) =>
    request('/api/v1/valuate/what-if', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  compareLocations: (pins) =>
    request('/api/v1/valuate/compare', {
      method: 'POST',
      body: JSON.stringify({ pins }),
    }),
  screenUndervalued: ({ district = 'ทั้งหมด', max_price_sqwah = 150000, max_dist_bts_m = 2000, min_far = 2.0 }) =>
    request(
      `/api/v1/investor/screener?district=${encodeURIComponent(district)}&max_price_sqwah=${max_price_sqwah}&max_dist_bts_m=${max_dist_bts_m}&min_far=${min_far}`
    ),
  login: (email, password) =>
    request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (email, password, full_name, company_name) =>
    request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name, company_name }),
    }),
  demoLogin: () =>
    request('/api/v1/auth/demo-login', {
      method: 'POST',
    }),
  getWatchlist: () => request('/api/v1/investor/watchlist'),
  addWatchlist: (item) =>
    request('/api/v1/investor/watchlist', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  deleteWatchlist: (id) =>
    request(`/api/v1/investor/watchlist/${id}`, {
      method: 'DELETE',
    }),
};
