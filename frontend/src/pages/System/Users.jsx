// src/pages/System/Users.jsx
import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, Modal, Form, Input, Select, message } from 'antd';
import { UserOutlined, UserAddOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getUserList, createUser, updateUser, deleteUser, getRoleList } from '@/services/user';
import PermissionButton from '@/components/PermissionButton';

const statusMap = {
  active: { text: '启用', color: 'green' },
  inactive: { text: '禁用', color: 'gray' },
};

const roleMap = {
  admin: { text: '管理员', color: 'red' },
  user: { text: '普通用户', color: 'blue' },
};

export function UserManagement() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState('create');
  const [selectedUser, setSelectedUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getUserList({
        page: pagination.current,
        pageSize: pagination.pageSize,
      });
      if (res.code === 0) {
        setData(res.data.list || []);
        setPagination({ ...pagination, total: res.data.total });
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await getRoleList();
      if (res.code === 0) {
        setRoles(res.data.list || []);
      }
    } catch (error) {
      console.error('获取角色列表失败:', error);
    }
  };

  useEffect(() => {
    fetchData();
    fetchRoles();
  }, []);

  const handleCreate = () => {
    setModalType('create');
    setSelectedUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setModalType('edit');
    setSelectedUser(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (record) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除用户 "${record.username}" 吗？`,
      onOk: async () => {
        try {
          const res = await deleteUser(record.id);
          if (res.code === 0) {
            message.success('删除成功');
            fetchData();
          } else {
            message.error(res.message || '删除失败');
          }
        } catch (error) {
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values) => {
    try {
      let res;
      if (modalType === 'create') {
        res = await createUser(values);
      } else {
        res = await updateUser(selectedUser.id, values);
      }
      if (res.code === 0) {
        message.success(modalType === 'create' ? '创建成功' : '更新成功');
        setModalVisible(false);
        fetchData();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (error) {
      message.error('操作失败');
    }
  };

  const columns = [
    {
      title: '头像',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar) => <img src={avatar} alt="头像" style={{ width: 32, height: 32, borderRadius: '50%' }} onError={(e) => e.target.src = 'https://via.placeholder.com/32'} />,
    },
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role) => {
        const item = roleMap[role] || { text: role, color: 'default' };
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
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <PermissionButton
            permission="user:update"
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </PermissionButton>
          <PermissionButton
            permission="user:delete"
            type="link"
            danger
            icon={<DeleteOutlined />}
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
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}><UserOutlined /> 用户管理</h2>
        <PermissionButton
          permission="user:create"
          type="primary"
          icon={<UserAddOutlined />}
          onClick={handleCreate}
        >
          添加用户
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

      <Modal
        title={modalType === 'create' ? '添加用户' : '编辑用户'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="用户名"
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, max: 20, message: '用户名长度为 3-20 位' },
            ]}
          >
            <Input placeholder="输入用户名" />
          </Form.Item>
          {modalType === 'create' && (
            <Form.Item
              label="密码"
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 位' },
              ]}
            >
              <Input.Password placeholder="输入密码" />
            </Form.Item>
          )}
          <Form.Item label="昵称" name="nickname">
            <Input placeholder="输入昵称" />
          </Form.Item>
          <Form.Item label="邮箱" name="email" rules={[{ type: 'email', message: '请输入有效的邮箱' }]}>
            <Input placeholder="输入邮箱" />
          </Form.Item>
          <Form.Item label="角色" name="role" rules={[{ required: true }]}>
            <Select placeholder="选择角色">
              {roles.map((role) => (
                <Select.Option key={role.id} value={role.name}>{role.displayName}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="状态" name="status" initialValue="active">
            <Select>
              <Select.Option value="active">启用</Select.Option>
              <Select.Option value="inactive">禁用</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">保存</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default UserManagement;
