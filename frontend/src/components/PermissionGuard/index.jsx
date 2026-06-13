// src/components/PermissionGuard/index.jsx
import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'umi';

export function PermissionGuard({
  permission,
  children,
  fallback = 'redirect',
}) {
  const navigate = useNavigate();
  const initialState = (global && global.__initialState) ? global.__initialState : {};
  const permissions = initialState.permissions || [];

  const hasPermission = permissions.includes(permission) || permissions.includes('*');

  if (!hasPermission) {
    if (fallback === 'redirect') {
      navigate('/dashboard', { replace: true });
      return null;
    }

    if (fallback === '403') {
      return (
        <Result
          status="403"
          title="403"
          subTitle="抱歉，您没有权限访问此页面"
          extra={
            <Button type="primary" onClick={() => navigate('/dashboard')}>
              返回首页
            </Button>
          }
        />
      );
    }

    return null;
  }

  return children;
}

export default PermissionGuard;
