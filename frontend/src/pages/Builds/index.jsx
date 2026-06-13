// src/pages/Builds/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Tag, Space, Button, Select, DatePicker } from 'antd';
import { useNavigate } from 'umi';
import { getBuildList } from '@/services/build';
import PermissionButton from '@/components/PermissionButton';

const statusMap = {
  pending: { text: '排队中', color: 'default' },
  running: { text: '构建中', color: 'blue' },
  success: { text: '成功', color: 'green' },
  failed: { text: '失败', color: 'red' },
  cancelled: { text: '已取消', color: 'gray' },
};

export function BuildList() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({ status: null, projectId: null });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getBuildList({
        page: pagination.current,
        pageSize: pagination.pageSize,
        ...filters,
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
      console.error('获取构建列表失败', error);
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
    { title: '构建号', dataIndex: 'buildNumber', key: 'buildNumber', width: 100 },
    { title: '项目', dataIndex: 'projectName', key: 'projectName' },
    { title: '流水线', dataIndex: 'pipelineName', key: 'pipelineName' },
    { title: '分支', dataIndex: 'branch', key: 'branch' },
    { title: '提交信息', dataIndex: 'commitMessage', key: 'commitMessage', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const item = statusMap[status] || { text: status, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '触发者', dataIndex: 'triggerBy', key: 'triggerBy' },
    { title: '耗时', dataIndex: 'duration', key: 'duration', render: (s) => `${s}s` },
    { title: '时间', dataIndex: 'startedAt', key: 'startedAt' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="link" onClick={() => navigate(`/builds/${record.id}`)}>详情</Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Select
            placeholder="筛选状态"
            allowClear
            style={{ width: 120 }}
            onChange={(val) => setFilters({ ...filters, status: val })}
          >
            {Object.entries(statusMap).map(([key, val]) => (
              <Select.Option key={key} value={key}>{val.text}</Select.Option>
            ))}
          </Select>
          <Button onClick={fetchData}>刷新</Button>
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
    </div>
  );
}

export default BuildList;
