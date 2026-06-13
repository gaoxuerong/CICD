// src/services/permission.js
import request from '@/utils/request';

export async function getPermissionList(params) {
  return request.get('/permissions', { params });
}

export async function getPermissionListGrouped(params) {
  return request.get('/permissions/grouped', { params });
}

export async function checkPermissions(data) {
  return request.post('/permissions/check', data);
}
