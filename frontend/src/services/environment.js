// src/services/environment.js
import request from '@/utils/request';

export async function getEnvironmentList(params) {
  return request.get('/environments', { params });
}

export async function getEnvironment(id) {
  return request.get(`/environments/${id}`);
}

export async function createEnvironment(data) {
  return request.post('/environments', data);
}

export async function updateEnvironment(id, data) {
  return request.put(`/environments/${id}`, data);
}

export async function deleteEnvironment(id) {
  return request.delete(`/environments/${id}`);
}
