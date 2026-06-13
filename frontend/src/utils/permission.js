// src/utils/permission.js

export function hasPermission(userPermissions = [], permission) {
  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }
  if (userPermissions.includes('*')) {
    return true;
  }
  return userPermissions.includes(permission);
}

export function getRoleName(role) {
  const roleMap = {
    admin: '系统管理员',
    project_admin: '项目管理员',
    developer: '开发者',
    viewer: '访客',
    owner: '项目所有者',
    maintainer: '项目维护者',
    guest: '项目访客',
  };
  return roleMap[role] || role;
}

export function isAdmin(role) {
  return role === 'admin';
}

export function canManageProject(platformRole, projectRole) {
  const adminRoles = ['admin', 'project_admin'];
  const ownerRoles = ['owner', 'maintainer'];
  return adminRoles.includes(platformRole) || ownerRoles.includes(projectRole);
}
