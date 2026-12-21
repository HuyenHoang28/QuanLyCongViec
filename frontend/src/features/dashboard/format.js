const VN_TZ = 'Asia/Ho_Chi_Minh';

export function formatOnTimeRate(rate) {
  if (rate == null || Number.isNaN(Number(rate))) return '—';
  const percent = Number(rate) * 100;
  return `${percent.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    timeZone: VN_TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function assigneeLabel(name) {
  return name || 'Chưa giao';
}

export function memberLabel(member) {
  return member?.full_name || 'Chưa giao';
}
