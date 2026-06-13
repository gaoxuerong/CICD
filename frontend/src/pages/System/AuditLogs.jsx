// src/pages/System/AuditLogs.jsx
import React, { useState, useEffect } from 'react';
import { Table, Card, Select, DatePicker, Button, Space, Tag } from 'antd';
import { FileTextOutlined, ReloadOutlined } from '@ant-design/icons';
import { getAuditLogList } from '@/services/auditLog';

const { RangePicker } = DatePicker;

const typeMap = {
  user_login: { text: '用户登录', color: 'blue' },
  user_logout: { text: '用户登出', color: 'default' },
  project_create: { text: '项目创建', color: 'green' },
  project_update: { text: '项目更新', color: 'orange' },
  project_delete: { text: '项目删除', color: 'red' },
  pipeline_create: { text: '流水线创建', color: 'green' },
  pipeline_update: { text: '流水线更新', color: 'orange' },
  pipeline_delete: { text: '流水线删除', color: 'red' },
  pipeline_execute: { text: '流水线执行', color: 'purple' },
  build_cancel: { text: '构建取消', color: 'orange' },
  build_retry: { text: '构建重试', color: 'blue' },
  environment_create: { text: '环境创建', color: 'green' },
  environment_update: { text: '环境更新', color: 'orange' },
  environment_delete: { text: '环境删除', color: 'red' },
  system_update: { text: '系统更新', color: 'purple' },
  role_create: { text: '角色创建', color: 'green' },
  role_update: { text: '角色更新', color: 'orange' },
  role_delete: { text: '角色删除', color: 'red' },
  permission_update: { text: '权限更新', color: 'purple' },
};

export function AuditLogs() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({
    type: null,
    user: null,
    dateRange: null,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        type: filters.type,
        user: filters.user,
      };
      if (filters.dateRange && filters.dateRange.length === 2) {
        params.startDate = filters.dateRange[0].format('YYYY-MM-DD');
        params.endDate = filters.dateRange[1].format('YYYY-MM-DD');
      }
      const res = await getAuditLogList(params);
      if (res.code === 0) {
        setData(res.data.list || []);
        setPagination({ ...pagination, total: res.data.total });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { title: '操作类型', dataIndex: 'type', key: 'type', render: (type) => {
      const item = typeMap[type] || { text: type, color: 'default' };
      return <Tag color={item.color}>{item.text}</Tag>;
    } },
    { title: '操作用户', dataIndex: 'operator', key: 'operator' },
    { title: '操作描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: 'IP地址', dataIndex: 'ipAddress', key: 'ipAddress' },
    { title: '用户代理', dataIndex: 'userAgent', key: 'userAgent', ellipsis: true },
    { title: '操作时间', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  return (
    <Card title={<><FileTextOutlined /> 审计日志</>} extra={
      <Space>
        <RangePicker
          onChange={(dates) => setFilters({ ...filters, dateRange: dates })}
        />
        <Select
          placeholder="筛选类型"
          allowClear
          style={{ width: 150 }}
          onChange={(val) => setFilters({ ...filters, type: val })}
        >
          {Object.entries(typeMap).map(([key, val]) => (
            <Select.Option key={key} value={key}>{val.text}</Select.Option>
          ))}
        </Select>
        <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
      </Space>
    }>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          onChange: (page, pageSize) => setPagination({ ...pagination, current: page, pageSize }),
        }}
      />
    </Card>
  );
}

export default AuditLogs;
