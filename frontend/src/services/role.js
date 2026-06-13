// src/services/role.js
import request from '@/utils/request';

export async function getRoleList(params) {
  return request.get('/roles', { params });
}

export async function getRole(roleCode) {
  return request.get(`/roles/${roleCode}`);
}

export async function updateRolePermissions(roleCode, permissions) {
  return request.put(`/roles/${roleCode}/permissions`, permissions);
}
