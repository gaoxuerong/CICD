// src/utils/storage.js
const TOKEN_KEY = 'cicd_token';
const REFRESH_TOKEN_KEY = 'cicd_refresh_token';
const PERMISSIONS_KEY = 'cicd_permissions';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token) {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getPermissions() {
  const stored = localStorage.getItem(PERMISSIONS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function setPermissions(permissions) {
  localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));
}

export function clearStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(PERMISSIONS_KEY);
}

export function getUserInfo() {
  const stored = localStorage.getItem('cicd_user_info');
  return stored ? JSON.parse(stored) : null;
}

export function setUserInfo(userInfo) {
  localStorage.setItem('cicd_user_info', JSON.stringify(userInfo));
}

export function removeUserInfo() {
  localStorage.removeItem('cicd_user_info');
}
