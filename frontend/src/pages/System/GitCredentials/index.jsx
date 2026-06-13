// src/pages/System/GitCredentials/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import {
  getGitCredentialList,
  getGitCredential,
  createGitCredential,
  updateGitCredential,
  deleteGitCredential
} from '@/services/gitCredential';
import PermissionButton from '@/components/PermissionButton';

const typeOptions = [
  { value: 'ssh', label: 'SSH 密钥' },
  { value: 'password', label: '用户名密码' },
  { value: 'token', label: '访问令牌' },
];

export function GitCredentials() {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getGitCredentialList();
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
      } else {
        setTableData([]);
      }
    } catch (error) {
      console.error('获取Git凭据列表失败', error);
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (values) => {
    try {
      const res = await createGitCredential(values);
      if (res.code === 0) {
        message.success('创建成功');
        setAddModalVisible(false);
        addForm.resetFields();
        fetchData();
      }
    } catch (error) {
      message.error('创建失败');
    }
  };

  const handleEdit = async (values) => {
    try {
      const res = await updateGitCredential(editingRecord.id, values);
      if (res.code === 0) {
        message.success('更新成功');
        setEditModalVisible(false);
        fetchData();
      }
    } catch (error) {
      message.error('更新失败');
    }
  };

  const handleDelete = async (record) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除凭据 ${record.name} 吗？`,
      onOk: async () => {
        try {
          const res = await deleteGitCredential(record.id);
          if (res.code === 0) {
            message.success('删除成功');
            fetchData();
          }
        } catch (error) {
          message.error('删除失败');
        }
      },
    });
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const option = typeOptions.find(o => o.value === type);
        return option ? option.label : type;
      },
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <PermissionButton
            permission="canManageGitCredential"
            type="link"
            onClick={() => {
              setEditingRecord(record);
              editForm.setFieldsValue({
                name: record.name,
                type: record.type,
                description: record.description,
              });
              setEditModalVisible(true);
            }}
          >
            编辑
          </PermissionButton>
          <PermissionButton
            permission="canManageGitCredential"
            type="link"
            danger
            onClick={() => handleDelete(record)}
          >
            删除
          </PermissionButton>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <PermissionButton
          permission="canManageGitCredential"
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setAddModalVisible(true)}
        >
          创建凭据
        </PermissionButton>
      </div>

      <Table
        columns={columns}
        dataSource={tableData}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title="创建 Git 凭据"
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          addForm.resetFields();
        }}
        onOk={() => addForm.submit()}
      >
        <Form form={addForm} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: '请输入名称' }]}
          >
            <Input placeholder="请输入名称" />
          </Form.Item>
          <Form.Item
            name="type"
            label="类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Select options={typeOptions} />
          </Form.Item>
          <Form.Item
            name="credential"
            label="凭据内容"
            rules={[{ required: true, message: '请输入凭据内容' }]}
          >
            <Input.Password placeholder="请输入凭据内容" />
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="编辑 Git 凭据"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onOk={() => editForm.submit()}
      >
        <Form form={editForm} onFinish={handleEdit} layout="vertical">
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: '请输入名称' }]}
          >
            <Input placeholder="请输入名称" />
          </Form.Item>
          <Form.Item
            name="type"
            label="类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Select options={typeOptions} disabled />
          </Form.Item>
          <Form.Item
            name="credential"
            label="凭据内容"
          >
            <Input.Password placeholder="留空不修改" />
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default GitCredentials;
