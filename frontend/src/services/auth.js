// src/services/auth.js
import request from '@/utils/request';

export async function login(data) {
  return request.post('/auth/login', data);
}

export async function register(data) {
  return request.post('/auth/register', data);
}

export async function refresh(refreshToken) {
  return request.post('/auth/refresh', { refreshToken });
}

export async function getProfile() {
  return request.get('/auth/profile');
}

export async function updateProfile(data) {
  return request.put('/auth/profile', data);
}

export async function getUserPermissions() {
  return request.get('/user/permissions');
}

export async function logout() {
  return request.post('/auth/logout');
}
