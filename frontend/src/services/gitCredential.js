// src/services/gitCredential.js
import request from '@/utils/request';

export async function getGitCredentialList(params) {
  return request.get('/git-credentials', { params });
}

export async function getGitCredential(id) {
  return request.get(`/git-credentials/${id}`);
}

export async function createGitCredential(data) {
  return request.post('/git-credentials', data);
}

export async function updateGitCredential(id, data) {
  return request.put(`/git-credentials/${id}`, data);
}

export async function deleteGitCredential(id) {
  return request.delete(`/git-credentials/${id}`);
}
