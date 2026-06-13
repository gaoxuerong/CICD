// src/pages/System/Roles/index.jsx
import React, { useState, useEffect } from 'react';
import { Table, Card, Modal, Form, Checkbox, Button, message, Space } from 'antd';
import { getRoleList, getRole, updateRolePermissions } from '@/services/role';
import { getPermissionListGrouped } from '@/services/permission';

export function RoleManagement() {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [permissionList, setPermissionList] = useState([]);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getRoleList();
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
      console.error('获取角色列表失败', error);
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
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
    }
  };

  useEffect(() => {
    fetchData();
    fetchPermissions();
  }, []);

  const handleEditRole = async (roleCode) => {
    try {
      const res = await getRole(roleCode);
      if (res.code === 0) {
        setEditingRole(res.data);
        form.setFieldsValue({
          permissions: res.data.permissions || [],
        });
        setEditModalVisible(true);
      }
    } catch (error) {
      message.error('获取角色信息失败');
    }
  };

  const handleSavePermissions = async (values) => {
    try {
      const res = await updateRolePermissions(editingRole.code, values);
      if (res.code === 0) {
        message.success('保存成功');
        setEditModalVisible(false);
        fetchData();
      }
    } catch (error) {
      message.error('保存失败');
    }
  };

  const columns = [
    { title: '角色代码', dataIndex: 'code', key: 'code' },
    { title: '角色名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '层级', dataIndex: 'level', key: 'level' },
    { title: '系统内置', dataIndex: 'isSystem', key: 'isSystem', render: (v) => v ? '是' : '否' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="link" onClick={() => handleEditRole(record.code)}>
          配置权限
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Card title="角色管理">
        <Table
          columns={columns}
          dataSource={tableData}
          rowKey="code"
          loading={loading}
        />
      </Card>

      <Modal
        title="配置角色权限"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} onFinish={handleSavePermissions} layout="vertical">
          <Form.Item name="permissions" label="权限列表">
            <Checkbox.Group>
              <Space direction="vertical" style={{ width: '100%' }}>
                {permissionList.map(group => (
                  <div key={group.resource}>
                    <div style={{ fontWeight: 'bold', marginBottom: 8 }}>
                      {group.resourceName}
                    </div>
                    <Checkbox.Group>
                      <Space wrap>
                        {group.permissions.map(perm => (
                          <Checkbox key={perm.code} value={perm.code}>
                            {perm.name}
                          </Checkbox>
                        ))}
                      </Space>
                    </Checkbox.Group>
                  </div>
                ))}
              </Space>
            </Checkbox.Group>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default RoleManagement;
