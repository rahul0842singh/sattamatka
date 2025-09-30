// app/admin/_utils/api.js
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export const ENDPOINTS = {
  me:             '/api/v1/auth/me',
  logout:         '/api/v1/auth/logout',
  // results (timewise)
  timewiseList:   (dateStr) => `/api/v1/results/timewise?dateStr=${encodeURIComponent(dateStr)}`,
  timewiseUpsert: '/api/v1/results/timewise',
  timewiseDelete: (id) => `/api/v1/results/timewise/${id}`,
  // monthly
  monthly:        (year, month) => `/api/v1/results/monthly?year=${year}&month=${month}`,
  // games
  games:          '/api/v1/games',
  gameUpdate:     (code) => `/api/v1/games/${encodeURIComponent(code)}`,
  gameDelete:     (code) => `/api/v1/games/${encodeURIComponent(code)}`,
  // optional:
  // changePassword: '/api/v1/auth/change-password',
};

export async function api(path, init) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    cache: 'no-store',
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`${res.status}: ${txt || res.statusText}`);
  }
  return res.json();
}

// ---- small helpers used across components ----
export const clsx = (...xs) => xs.filter(Boolean).join(' ');
export const pad2 = (n) => String(n).padStart(2, '0');
export const todayYMD = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
export const ymdToNice = (ymd) => {
  const d = new Date(ymd + 'T00:00:00');
  return d.toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
};
export const monthName = (m) =>
  ['January','February','March','April','May','June','July','August','September','October','November','December'][m-1];
