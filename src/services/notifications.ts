import { apiFetch, ApiResult } from './api';

export interface AppNotification {
  id:              string;
  templateKey:     string;
  title:           string;
  body:            string;
  localeRendered:  string;
  channels:        string[];
  readAt:          string | null;
  createdAt:       string;
}

interface PaginatedNotifications {
  items:       AppNotification[];
  nextCursor:  string | null;
  total:       number;
  unreadCount: number;
}

// §16.1 — List own notifications
export function listMyNotifications(params: {
  read?:   boolean;
  limit?:  number;
  cursor?: string;
} = {}): Promise<ApiResult<PaginatedNotifications>> {
  const query = new URLSearchParams({ limit: String(params.limit ?? 20) });
  if (params.read !== undefined) query.set('read', String(params.read));
  if (params.cursor)             query.set('cursor', params.cursor);
  return apiFetch<PaginatedNotifications>(`/me/notifications?${query.toString()}`, {
    method: 'GET',
    tag:    'notifications.list',
  });
}

// §16.2 — Mark a single notification read
export function markNotificationRead(id: string): Promise<ApiResult<AppNotification>> {
  return apiFetch<AppNotification>(`/me/notifications/${id}/read`, {
    method: 'POST',
    tag:    'notifications.read',
  });
}

// §16.3 — Mark all notifications read
export function markAllNotificationsRead(): Promise<ApiResult<void>> {
  return apiFetch<void>('/me/notifications/read-all', {
    method: 'POST',
    tag:    'notifications.readAll',
  });
}
