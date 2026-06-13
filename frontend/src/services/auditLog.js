// src/services/auditLog.js
import request from '@/utils/request';

export async function getAuditLogList(params) {
  return request.get('/audit-logs', { params });
}
