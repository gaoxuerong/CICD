// src/services/user.js
import request from '@/utils/request';

export async function getUserList(params) {
  return request.get('/users', { params });
}

export async function getUser(id) {
  return request.get(`/users/${id}`);
}

export async function createUser(data) {
  return request.post('/users', data);
}

export async function updateUser(id, data) {
  return request.put(`/users/${id}`, data);
}

export async function deleteUser(id) {
  return request.delete(`/users/${id}`);
}

export async function resetUserPassword(id, data) {
  return request.post(`/users/${id}/reset-password`, data);
}

export async function getRoleList(params) {
  return request.get('/roles', { params });
}
