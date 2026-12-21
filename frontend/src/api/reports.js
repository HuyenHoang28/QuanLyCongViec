import {
  AUTH_EXPIRED_EVENT,
  ApiError,
  apiFetch,
  clearToken,
  getToken,
} from './client.js';
import { toSearchParams } from './query.js';

const BASE_URL = import.meta.env.VITE_API_URL ?? '';
const DEFAULT_CSV_NAME = 'bao_cao_cong_viec.csv';

export function getReport(filters) {
  const query = toSearchParams(filters);
  return apiFetch(query ? `/api/reports?${query}` : '/api/reports');
}

function parseDetail(detail, status) {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item?.msg ?? 'Dữ liệu không hợp lệ').join('; ');
  }
  if (status === 0) return 'Không kết nối được máy chủ';
  if (status === 401) return 'Chưa đăng nhập hoặc phiên đã hết hạn';
  if (status === 403) return 'Bạn không có quyền xuất báo cáo này';
  if (status === 404) return 'Không tìm thấy dự án';
  return `Lỗi ${status}`;
}

function filenameFromDisposition(header) {
  if (!header) return DEFAULT_CSV_NAME;
  const utfMatch = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1]);
    } catch {
      return utfMatch[1];
    }
  }
  const plainMatch = header.match(/filename="?([^"]+)"?/i);
  return plainMatch?.[1] || DEFAULT_CSV_NAME;
}

function triggerDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

// Tải CSV dạng Blob. Không dùng apiFetch vì hàm đó luôn parse JSON.
export async function downloadReportCsv(filters) {
  const token = getToken();
  const query = toSearchParams(filters);
  const path = query ? `/api/reports/export.csv?${query}` : '/api/reports/export.csv';

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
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

  const blob = await res.blob();
  const filename = filenameFromDisposition(res.headers.get('Content-Disposition'));
  triggerDownload(blob, filename);
  return filename;
}
