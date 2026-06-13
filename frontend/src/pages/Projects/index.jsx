// src/pages/Projects/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Input, Card, Modal, Form, Select, message } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { getProjectList } from '@/services/project';
import PermissionButton from '@/components/PermissionButton';

export function ProjectList() {
  const navigate = useNavigate();
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchKeyword, setSearchKeyword] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getProjectList({
        page: pagination.current,
        pageSize: pagination.pageSize,
        keyword: searchKeyword,
      });
      if (res && res.code === 0 && res.data) {
        let data = res.data;
        if (Array.isArray(data)) {
          setTableData(data);
        } else if (data.list && Array.isArray(data.list)) {
          setTableData(data.list);
        } else if (typeof data === 'object') {
          setTableData([data]);
        } else {
          setTableData([]);
        }
        setPagination({ ...pagination, total: data.total || 0 });
      } else {
        setTableData([]);
        setPagination({ ...pagination, total: 0 });
      }
    } catch (error) {
      console.error('获取项目列表失败', error);
      setTableData([]);
      setPagination({ ...pagination, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.current, pagination.pageSize]);

  const columns = [
    { title: '项目名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '语言', dataIndex: 'language', key: 'language' },
    { title: '状态', dataIndex: 'status', key: 'status' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => navigate(`/projects/${record.id}`)}>查看</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space>
          <Input
            placeholder="搜索项目"
            prefix={<SearchOutlined />}
            value={searchKeyword}
            onChange={e => setSearchKeyword(e.target.value)}
            onPressEnter={fetchData}
            style={{ width: 200 }}
          />
          <Button onClick={fetchData}>搜索</Button>
        </Space>
        <PermissionButton permission="canManageProject" type="primary" icon={<PlusOutlined />}>
          创建项目
        </PermissionButton>
      </div>

      <Table
        columns={columns}
        dataSource={tableData}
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

export default ProjectList;
