import { apiFetch } from './client';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

type NotificationType = 'NEW_POST' | 'POST_ACKNOWLEDGED';

interface NotificationActor {
  id: string;
  displayName: string;
}

interface NotificationPost {
  id: string;
  category: string;
  message: string;
}

interface Notification {
  id: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  actor: NotificationActor;
  post: NotificationPost;
}

interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

function authHeaders(token: string) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

async function listNotifications(token: string): Promise<NotificationsResponse> {
  const res = await apiFetch(`${BASE_URL}/api/notifications`, { headers: authHeaders(token) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to fetch notifications');
  return { notifications: json.data as Notification[], unreadCount: json.unreadCount as number };
}

async function markNotificationRead(token: string, notificationId: string): Promise<void> {
  const res = await apiFetch(`${BASE_URL}/api/notifications/${notificationId}/read`, {
    method: 'POST',
    headers: authHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to mark notification as read');
}

async function markAllNotificationsRead(token: string): Promise<void> {
  const res = await apiFetch(`${BASE_URL}/api/notifications/read-all`, {
    method: 'POST',
    headers: authHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to mark notifications as read');
}

export { listNotifications, markNotificationRead, markAllNotificationsRead };
export type { Notification, NotificationType, NotificationActor, NotificationPost };
