// src/utils/request.js
import { message } from 'antd';
import { getToken, setToken, setRefreshToken, removeToken, getRefreshToken } from './storage';

const BASE_URL = process.env.API_BASE_URL || '/api';

let isRefreshing = false;
let requestQueue = [];

async function refreshToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    window.location.href = '/login';
    throw new Error('No refresh token');
  }

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await res.json();

    if (data.code === 0) {
      setToken(data.data.token);
      setRefreshToken(data.data.refreshToken);
      return data.data;
    } else {
      throw new Error('Refresh failed');
    }
  } catch (e) {
    removeToken();
    window.location.href = '/login';
    throw e;
  }
}

function buildUrl(url, params) {
  if (!params || Object.keys(params).length === 0) {
    return url;
  }
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `${url}?${queryString}` : url;
}

async function request(url, options = {}) {
  const token = getToken();
  const { method = 'GET', data, params, ...restOptions } = options;

  const defaultOptions = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...restOptions,
  };

  if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
    defaultOptions.body = JSON.stringify(data);
  }

  const fullUrl = buildUrl(`${BASE_URL}${url}`, params);

  let res;
  try {
    res = await fetch(fullUrl, defaultOptions);
  } catch (error) {
    message.error('网络错误，请检查连接');
    throw error;
  }

  const contentType = res.headers.get('content-type');
  let result;
  if (contentType && contentType.includes('application/json')) {
    result = await res.json();
  } else {
    result = { code: 0, data: await res.text() };
  }

  if (res.status === 401) {
    if (result.code === -2 && !defaultOptions._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          requestQueue.push({ resolve, reject });
        });
      }

      defaultOptions._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshToken();

        requestQueue.forEach(({ resolve }) => resolve(request(url, options)));
        requestQueue = [];

        return request(url, options);
      } catch (e) {
        requestQueue.forEach(({ reject }) => reject(e));
        requestQueue = [];
        throw e;
      } finally {
        isRefreshing = false;
      }
    }

    removeToken();
    window.location.href = '/login';
    throw new Error(result.message || '未授权');
  }

  if (res.status === 403) {
    message.error('您没有权限执行此操作');
  }

  if (res.status === 404) {
    message.error('资源不存在');
  }

  if (res.status === 422) {
    message.error(result.message || '参数校验失败');
  }

  if (res.status >= 500) {
    message.error('服务器错误，请稍后重试');
  }

  return result;
}

export default {
  get(url, options = {}) {
    return request(url, { ...options, method: 'GET' });
  },

  post(url, data, options = {}) {
    return request(url, { ...options, method: 'POST', data });
  },

  put(url, data, options = {}) {
    return request(url, { ...options, method: 'PUT', data });
  },

  delete(url, options = {}) {
    return request(url, { ...options, method: 'DELETE' });
  },

  patch(url, data, options = {}) {
    return request(url, { ...options, method: 'PATCH', data });
  },
};
