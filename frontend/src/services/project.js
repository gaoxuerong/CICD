// src/services/project.js
import request from '@/utils/request';

export async function getProjectList(params) {
  return request.get('/projects', { params });
}

export async function getProject(id) {
  return request.get(`/projects/${id}`);
}

export async function createProject(data) {
  return request.post('/projects', data);
}

export async function updateProject(id, data) {
  return request.put(`/projects/${id}`, data);
}

export async function deleteProject(id) {
  return request.delete(`/projects/${id}`);
}

export async function getProjectMembers(projectId) {
  return request.get(`/projects/${projectId}/members`);
}

export async function addProjectMember(projectId, data) {
  return request.post(`/projects/${projectId}/members`, data);
}

export async function batchAddProjectMembers(projectId, members) {
  return request.post(`/projects/${projectId}/members/batch`, { members });
}

export async function updateProjectMember(projectId, userId, data) {
  return request.put(`/projects/${projectId}/members/${userId}`, data);
}

export async function removeProjectMember(projectId, userId) {
  return request.delete(`/projects/${projectId}/members/${userId}`);
}

export async function transferProjectOwnership(projectId, data) {
  return request.post(`/projects/${projectId}/transfer-ownership`, data);
}

export async function getUserProjects() {
  return request.get('/user/projects');
}
