import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, EmptyState, ErrorState, Spinner, useToast } from '../../components/ui';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from './useNotifications.js';

const TYPE_META = {
  task_assigned: { label: 'Giao việc', variant: 'info' },
  task_due_soon: { label: 'Sắp hết hạn', variant: 'warning' },
  task_overdue: { label: 'Quá hạn', variant: 'danger' },
};

function formatRelativeTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} ngày trước`;
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function NotificationBell({ align = 'right' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data, isPending, isError, error, refetch } = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();

  const items = data?.items ?? [];
  const unreadCount = data?.unread_count ?? 0;

  useEffect(() => {
    if (!open) return undefined;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleSelect(item) {
    if (!item.read_at) {
      markReadMutation.mutate(item.id);
    }
    setOpen(false);
    if (item.project_id && item.task_id) {
      navigate(`/projects/${item.project_id}?task=${item.task_id}`);
    } else if (item.project_id) {
      navigate(`/projects/${item.project_id}`);
    }
  }

  function handleMarkAll() {
    markAllMutation.mutate(undefined, {
      onError: (err) => showToast(err.message || 'Không cập nhật được thông báo', { variant: 'danger' }),
    });
  }

  const desktopPosition =
    align === 'left' ? 'sm:left-0 sm:right-auto' : 'sm:right-0 sm:left-auto';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={unreadCount > 0 ? `Thông báo (${unreadCount} chưa đọc)` : 'Thông báo'}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-muted/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 inline-flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Danh sách thông báo"
          className={`fixed inset-x-3 top-14 z-50 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-[var(--shadow-modal)] sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:w-96 ${desktopPosition}`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">Thông báo</h2>
              {unreadCount > 0 && <Badge variant="primary">{unreadCount} mới</Badge>}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                disabled={markAllMutation.isPending}
                className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
              >
                {markAllMutation.isPending ? 'Đang xử lý...' : 'Đọc tất cả'}
              </button>
            )}
          </div>

          <div className="ui-scrollbar max-h-[65vh] overflow-y-auto sm:max-h-96">
            {isPending ? (
              <Spinner centered size="md" label="Đang tải thông báo..." />
            ) : isError ? (
              <div className="p-3">
                <ErrorState
                  title="Không tải được thông báo"
                  message={error?.message}
                  onRetry={() => refetch()}
                />
              </div>
            ) : items.length === 0 ? (
              <div className="p-3">
                <EmptyState
                  title="Chưa có thông báo nào"
                  description="Thông báo giao việc và hạn hoàn thành sẽ xuất hiện tại đây."
                  className="border-0 py-6"
                />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => {
                  const meta = TYPE_META[item.type] ?? { label: 'Thông báo', variant: 'neutral' };
                  const isUnread = !item.read_at;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted ${
                          isUnread ? 'bg-primary-subtle/50' : 'bg-surface'
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            isUnread ? 'bg-primary' : 'bg-transparent'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant={meta.variant}>{meta.label}</Badge>
                            <span className="text-xs text-muted">
                              {formatRelativeTime(item.created_at)}
                            </span>
                          </div>
                          <p
                            className={`break-words text-sm leading-snug ${
                              isUnread ? 'font-medium text-ink' : 'text-muted'
                            }`}
                          >
                            {item.message}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
