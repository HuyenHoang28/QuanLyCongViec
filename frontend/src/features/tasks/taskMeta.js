// Nhãn, màu và helper ngày cho task. Thứ tự STATUSES là thứ tự cột Kanban.

export const STATUSES = [
  { value: 'todo', label: 'Cần làm', badge: 'neutral' },
  { value: 'doing', label: 'Đang làm', badge: 'info' },
  { value: 'done', label: 'Hoàn thành', badge: 'success' },
];

export const PRIORITIES = [
  { value: 'high', label: 'Cao', badge: 'danger' },
  { value: 'medium', label: 'Trung bình', badge: 'warning' },
  { value: 'low', label: 'Thấp', badge: 'neutral' },
];

export const statusOf = (value) => STATUSES.find((s) => s.value === value) ?? STATUSES[0];
export const priorityOf = (value) => PRIORITIES.find((p) => p.value === value) ?? PRIORITIES[1];

const pad = (n) => String(n).padStart(2, '0');

// ISO (UTC) -> 'YYYY-MM-DD' theo giờ máy, để đưa vào <input type="date">.
export function toDateInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// 'YYYY-MM-DD' -> ISO cuối ngày đó theo giờ máy. Hạn là "trong ngày", không phải 0h.
export function fromDateInput(value) {
  return value ? new Date(`${value}T23:59:59`).toISOString() : null;
}

export function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('vi-VN') : '';
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isOverdue(task, now = Date.now()) {
  return Boolean(task.due_date) && task.status !== 'done' && new Date(task.due_date) < now;
}
