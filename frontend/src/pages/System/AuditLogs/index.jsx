// src/pages/System/AuditLogs/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Select, DatePicker, Space, Card } from 'antd';
import request from '@/utils/request';

const { RangePicker } = DatePicker;

export function AuditLogs() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [filters, setFilters] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await request.get('/audit-logs', {
        params: { page: pagination.current, pageSize: pagination.pageSize, ...filters },
      });
      if (res && res.code === 0 && res.data) {
        let data = res.data;
        if (Array.isArray(data)) {
          setData(data);
        } else if (data.list && Array.isArray(data.list)) {
          setData(data.list);
        } else if (typeof data === 'object') {
          setData([data]);
        } else {
          setData([]);
        }
        setPagination({ ...pagination, total: data.total || 0 });
      } else {
        setData([]);
        setPagination({ ...pagination, total: 0 });
      }
    } catch (error) {
      console.error('获取审计日志失败', error);
      setData([]);
      setPagination({ ...pagination, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { title: '操作人', dataIndex: 'username', key: 'username' },
    { title: '操作类型', dataIndex: 'action', key: 'action' },
    { title: '目标类型', dataIndex: 'targetType', key: 'targetType' },
    { title: '目标名称', dataIndex: 'targetName', key: 'targetName' },
    { title: 'IP 地址', dataIndex: 'ip', key: 'ip' },
    { title: '时间', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  return (
    <Card>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Select placeholder="操作类型" allowClear style={{ width: 120 }}
            onChange={(val) => setFilters({ ...filters, action: val })}>
            <Select.Option value="create">创建</Select.Option>
            <Select.Option value="update">更新</Select.Option>
            <Select.Option value="delete">删除</Select.Option>
          </Select>
          <RangePicker onChange={(dates) => setFilters({ ...filters, dateRange: dates })} />
          <a onClick={fetchData}>搜索</a>
        </Space>
      </div>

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
