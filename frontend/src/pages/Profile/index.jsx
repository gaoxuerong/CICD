import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Avatar, message } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { updateProfile, getProfile } from '@/services/auth';

export function Profile() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await getProfile();
        if (res.code === 0) {
          setUserInfo(res.data);
          form.setFieldsValue({
            username: res.data.username,
            nickname: res.data.nickname,
            email: res.data.email,
          });
        }
      } catch {
        // will redirect via request.js interceptor
      }
    })();
  }, []);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await updateProfile({
        nickname: values.nickname,
        email: values.email,
      });
      if (res.code === 0) {
        message.success('更新成功');
        setUserInfo(res.data);
      }
    } catch {
      message.error('更新失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="个人资料">
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ textAlign: 'center' }}>
          <Avatar size={80} src={userInfo?.avatar} icon={<UserOutlined />} />
        </div>
        <div style={{ flex: 1 }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            <Form.Item label="用户名" name="username">
              <Input disabled />
            </Form.Item>
            <Form.Item label="昵称" name="nickname">
              <Input />
            </Form.Item>
            <Form.Item label="邮箱" name="email">
              <Input />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存修改
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </Card>
  );
}

export default Profile;
