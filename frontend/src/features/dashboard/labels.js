export const STATUS_LABELS = {
  todo: 'Cần làm',
  doing: 'Đang làm',
  done: 'Hoàn thành',
};

export const PRIORITY_LABELS = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
};

export const PRESET_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'today', label: 'Hôm nay' },
  { value: 'week', label: 'Tuần này' },
  { value: 'month', label: 'Tháng này' },
];

export const PRIORITY_OPTIONS = [
  { value: '', label: 'Mọi mức ưu tiên' },
  { value: 'low', label: 'Thấp' },
  { value: 'medium', label: 'Trung bình' },
  { value: 'high', label: 'Cao' },
];

export const STATUS_BADGE_CLASS = {
  todo: 'bg-muted/15 text-muted',
  doing: 'bg-primary/15 text-primary',
  done: 'bg-success/15 text-success',
};

export const PRIORITY_BADGE_CLASS = {
  low: 'bg-muted/15 text-muted',
  medium: 'bg-primary/15 text-primary',
  high: 'bg-danger/15 text-danger',
};

export const OUTCOME_BADGE_CLASS = {
  early: 'bg-success/15 text-success',
  on_time: 'bg-success/15 text-success',
  late: 'bg-danger/15 text-danger',
  missing_dates: 'bg-muted/15 text-muted',
  overdue: 'bg-danger/15 text-danger',
  not_due: 'bg-primary/15 text-primary',
};
