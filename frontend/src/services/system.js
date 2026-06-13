// src/services/system.js
import request from '@/utils/request';

export async function getSystemSettings() {
  return request.get('/settings');
}

export async function updateSystemSettings(data) {
  return request.put('/settings', data);
}

export async function testSmtpSettings(data) {
  return request.post('/settings/test-smtp', data);
}
