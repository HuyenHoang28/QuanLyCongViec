// Lớp DUY NHẤT gọi backend. Feature/page chỉ import từ thư mục api/.
const BASE_URL = import.meta.env.VITE_API_URL ?? '';
const TOKEN_KEY = 'token';

// Phát ra khi token hết hạn / không hợp lệ, để RequireAuth đưa về trang đăng nhập.
export const AUTH_EXPIRED_EVENT = 'auth:expired';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// FastAPI trả `detail` dạng chuỗi (HTTPException) hoặc mảng (lỗi validate 422).
function parseDetail(detail, status) {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item?.msg ?? 'Dữ liệu không hợp lệ').join('; ');
  }
  if (status === 0) return 'Không kết nối được máy chủ';
  return `Lỗi ${status}`;
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(parseDetail(null, 0), 0);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 && token) {
      clearToken();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    throw new ApiError(parseDetail(body.detail, res.status), res.status);
  }
  return res.status === 204 ? null : res.json();
}
