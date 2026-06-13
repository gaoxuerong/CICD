// src/pages/System/Permissions/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Card, Collapse } from 'antd';
import { getPermissionListGrouped } from '@/services/permission';

export function PermissionManagement() {
  const [permissionList, setPermissionList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getPermissionListGrouped();
      if (res && res.code === 0 && res.data) {
        setPermissionList(Array.isArray(res.data) ? res.data : []);
      } else {
        setPermissionList([]);
      }
    } catch (error) {
      console.error('获取权限列表失败', error);
      setPermissionList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { title: '权限代码', dataIndex: 'code', key: 'code', width: 200 },
    { title: '权限名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '资源', dataIndex: 'resource', key: 'resource', width: 150 },
    { title: '操作', dataIndex: 'action', key: 'action', width: 100 },
    { title: '描述', dataIndex: 'description', key: 'description' },
  ];

  const items = permissionList.map(group => ({
    key: group.resource,
    label: `${group.resourceName} (${group.permissions.length})`,
    children: (
      <Table
        columns={columns}
        dataSource={group.permissions}
        rowKey="code"
        pagination={false}
        size="small"
      />
    ),
  }));

  return (
    <div>
      <Card title="权限管理">
        <Collapse items={items} defaultActiveKey={permissionList.map(g => g.resource)} />
      </Card>
    </div>
  );
}

export default PermissionManagement;
