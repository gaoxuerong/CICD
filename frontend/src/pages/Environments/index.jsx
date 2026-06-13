// src/pages/Environments/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Tag, Space, Button } from 'antd';
import { getEnvironmentList } from '@/services/environment';

const typeMap = {
  development: { text: '开发环境', color: 'blue' },
  testing: { text: '测试环境', color: 'orange' },
  staging: { text: '预发布环境', color: 'purple' },
  production: { text: '生产环境', color: 'red' },
};

const statusMap = {
  active: { text: '正常', color: 'green' },
  inactive: { text: '停用', color: 'gray' },
};

export function EnvironmentList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getEnvironmentList({
        page: pagination.current,
        pageSize: pagination.pageSize,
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
      console.error('获取环境列表失败', error);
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
    { title: '环境名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const item = typeMap[type] || { text: type, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
    { title: '部署地址', dataIndex: 'deployUrl', key: 'deployUrl', ellipsis: true },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const item = statusMap[status] || { text: status, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    { title: '操作', key: 'action', render: () => <Button type="link">详情</Button> },
  ];

  return (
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
  );
}

export default EnvironmentList;
