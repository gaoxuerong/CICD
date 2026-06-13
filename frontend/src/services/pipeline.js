// src/services/pipeline.js
import request from '@/utils/request';

export async function getPipelineList(params) {
  return request.get('/pipelines', { params });
}

export async function getPipeline(id) {
  return request.get(`/pipelines/${id}`);
}

export async function createPipeline(data) {
  return request.post('/pipelines', data);
}

export async function updatePipeline(id, data) {
  return request.put(`/pipelines/${id}`, data);
}

export async function deletePipeline(id) {
  return request.delete(`/pipelines/${id}`);
}

export async function togglePipeline(id, status) {
  return request.put(`/pipelines/${id}`, { status });
}
