import { apiFetch } from './client.js';

export function listNotifications({ unreadOnly = false, limit = 30 } = {}) {
  const params = new URLSearchParams();
  if (unreadOnly) params.set('unread_only', 'true');
  if (limit) params.set('limit', String(limit));
  const query = params.toString();
  return apiFetch(`/api/notifications${query ? `?${query}` : ''}`);
}

export function markNotificationRead(notificationId) {
  return apiFetch(`/api/notifications/${notificationId}/read`, { method: 'POST' });
}

export function markAllNotificationsRead() {
  return apiFetch('/api/notifications/read-all', { method: 'POST' });
}
