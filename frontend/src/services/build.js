// src/services/build.js
import request from '@/utils/request';

export async function getBuildList(params) {
  return request.get('/builds', { params });
}

export async function getBuild(id) {
  return request.get(`/builds/${id}`);
}

export async function triggerBuild(data) {
  return request.post('/builds', data);
}

export async function cancelBuild(id) {
  return request.put(`/builds/${id}/cancel`);
}

export async function retryBuild(id) {
  return request.post(`/builds/${id}/retry`);
}

export async function getBuildLogs(id) {
  return request.get(`/builds/${id}/logs`);
}
