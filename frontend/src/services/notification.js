// src/services/notification.js
import request from '@/utils/request';

export async function getNotificationList(params) {
  return request.get('/notifications', { params });
}

export async function getUnreadCount() {
  return request.get('/notifications/unread-count');
}

export async function markAsRead(id) {
  return request.put(`/notifications/${id}/read`);
}

export async function markAllAsRead() {
  return request.put('/notifications/read-all');
}
