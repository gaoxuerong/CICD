// src/pages/Projects/members.jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Select, message } from 'antd';
import { PlusOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'umi';
import { getProjectMembers, addProjectMember, updateProjectMember, removeProjectMember } from '@/services/project';
import PermissionButton from '@/components/PermissionButton';

const projectRoleOptions = [
  { value: 'owner', label: '项目所有者' },
  { value: 'maintainer', label: '项目维护者' },
  { value: 'developer', label: '项目开发者' },
  { value: 'guest', label: '项目访客' },
];

export function ProjectMembers() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getProjectMembers(projectId);
      if (res.code === 0) {
        setTableData(res.data || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const handleAddMember = async (values) => {
    try {
      const res = await addProjectMember(projectId, values);
      if (res.code === 0) {
        message.success('添加成功');
        setAddModalVisible(false);
        addForm.resetFields();
        fetchData();
      }
    } catch (error) {
      message.error('添加失败');
    }
  };

  const handleEditMember = async (values) => {
    try {
      const res = await updateProjectMember(projectId, editingMember.userId, values);
      if (res.code === 0) {
        message.success('更新成功');
        setEditModalVisible(false);
        fetchData();
      }
    } catch (error) {
      message.error('更新失败');
    }
  };

  const handleRemoveMember = async (member) => {
    Modal.confirm({
      title: '确认移除成员',
      content: `确定要移除用户 ${member.username} 吗？`,
      onOk: async () => {
        try {
          const res = await removeProjectMember(projectId, member.userId);
          if (res.code === 0) {
            message.success('移除成功');
            fetchData();
          }
        } catch (error) {
          message.error('移除失败');
        }
      },
    });
  };

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '角色', dataIndex: 'role', key: 'role', render: (role) => {
        const option = projectRoleOptions.find(o => o.value === role);
        return option ? option.label : role;
      }},
    { title: '加入时间', dataIndex: 'joinedAt', key: 'joinedAt' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <PermissionButton
            permission="canManageProjectMembers"
            type="link"
            onClick={() => {
              setEditingMember(record);
              editForm.setFieldsValue({ role: record.role });
              setEditModalVisible(true);
            }}
          >
            编辑角色
          </PermissionButton>
          <PermissionButton
            permission="canManageProjectMembers"
            type="link"
            danger
            onClick={() => handleRemoveMember(record)}
          >
            移除
          </PermissionButton>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/projects/${projectId}`)}>
          返回项目
        </Button>
        <PermissionButton
          permission="canManageProjectMembers"
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setAddModalVisible(true)}
        >
          添加成员
        </PermissionButton>
      </div>

      <Table
        columns={columns}
        dataSource={tableData}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title="添加项目成员"
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          addForm.resetFields();
        }}
        onOk={() => addForm.submit()}
      >
        <Form form={addForm} onFinish={handleAddMember} layout="vertical">
          <Form.Item
            name="userId"
            label="用户ID"
            rules={[{ required: true, message: '请输入用户ID' }]}
          >
            <Select placeholder="选择用户" showSearch />
          </Form.Item>
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
            initialValue="developer"
          >
            <Select options={projectRoleOptions} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="编辑成员角色"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onOk={() => editForm.submit()}
      >
        <Form form={editForm} onFinish={handleEditMember} layout="vertical">
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select options={projectRoleOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ProjectMembers;
