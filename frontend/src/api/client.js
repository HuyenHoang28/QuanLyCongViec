// Lớp DUY NHẤT gọi backend. Feature/page chỉ import từ thư mục api/.
const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `Lỗi ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}
