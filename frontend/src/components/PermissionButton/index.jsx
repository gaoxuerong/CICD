// src/components/PermissionButton/index.jsx
import React from 'react';
import { Button, Tooltip } from 'antd';

export function PermissionButton({
  permission,
  children,
  mode = 'hidden',
  tooltip = '您没有此权限',
  type = 'primary',
  danger = false,
  onClick,
  ...props
}) {
  const initialState = (global && global.__initialState) ? global.__initialState : {};
  const permissions = initialState.permissions || [];

  const hasPermission = permissions.includes(permission) || permissions.includes('*');

  if (mode === 'hidden' && !hasPermission) {
    return null;
  }

  const button = (
    <Button
      type={type}
      danger={danger}
      disabled={!hasPermission}
      onClick={onClick}
      {...props}
    >
      {children}
    </Button>
  );

  if (mode === 'disabled' && !hasPermission) {
    return (
      <Tooltip title={tooltip}>
        {button}
      </Tooltip>
    );
  }

  return button;
}

export default PermissionButton;
