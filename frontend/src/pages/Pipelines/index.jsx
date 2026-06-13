// src/pages/Pipelines/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Card } from 'antd';
import { PlusOutlined, PlaySquareOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { getPipelineList } from '@/services/pipeline';
import PermissionButton from '@/components/PermissionButton';

const triggerTypeMap = {
  manual: { text: '手动触发', color: 'default' },
  push: { text: '代码推送', color: 'blue' },
  merge_request: { text: '合并请求', color: 'purple' },
  schedule: { text: '定时任务', color: 'orange' },
};

const statusMap = {
  enabled: { text: '启用', color: 'green' },
  disabled: { text: '禁用', color: 'red' },
};

export function PipelineList() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getPipelineList({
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
      console.error('获取流水线列表失败', error);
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
    { title: '流水线名称', dataIndex: 'name', key: 'name' },
    { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
    { title: '分支过滤', dataIndex: 'branchFilter', key: 'branchFilter' },
    {
      title: '触发类型',
      dataIndex: 'triggerType',
      key: 'triggerType',
      render: (type) => {
        const item = triggerTypeMap[type] || { text: type, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const item = statusMap[status] || { text: status, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '最近构建', dataIndex: 'lastBuildAt', key: 'lastBuildAt' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => navigate(`/pipelines/${record.id}`)}>详情</Button>
          <PermissionButton
            permission="canTriggerBuild"
            mode="disabled"
            type="link"
            icon={<PlaySquareOutlined />}
          >
            触发
          </PermissionButton>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <PermissionButton
          permission="canManagePipeline"
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/pipelines/create')}
        >
          创建流水线
        </PermissionButton>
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

export default PipelineList;
