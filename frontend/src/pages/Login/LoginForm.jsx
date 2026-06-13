// src/pages/Login/LoginForm.jsx
import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { login } from '@/services/auth';
import { setPermissions } from '@/utils/storage';

const { Password } = Input;

export function LoginForm() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const { username, password } = values;
      const res = await login({ username, password });

      if (res.code === 0) {
        localStorage.setItem('cicd_token', res.data.token);
        localStorage.setItem('cicd_refresh_token', res.data.refreshToken);
        localStorage.setItem('cicd_user_info', JSON.stringify(res.data.userInfo));
        setPermissions(res.data.userInfo.permissions || []);

        message.success('登录成功');
        navigate('/dashboard');
      } else {
        message.error(res.message || '登录失败');
      }
    } catch (error) {
      message.error('登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      form={form}
      onFinish={handleSubmit}
      size="large"
      initialValues={{ remember: true }}
    >
      <Form.Item
        name="username"
        rules={[
          { required: true, message: '请输入用户名' },
          { min: 3, max: 20, message: '用户名长度为 3-20 位' }
        ]}
      >
        <Input prefix={<UserOutlined />} placeholder="用户名" />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码至少 6 位' }
        ]}
      >
        <Password prefix={<LockOutlined />} placeholder="密码" />
      </Form.Item>

      <Form.Item name="remember" valuePropName="checked">
        <div className="login-options">
          <Checkbox>记住我</Checkbox>
          <a href="#/forgot-password">忘记密码？</a>
        </div>
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          登录
        </Button>
      </Form.Item>

      <div className="login-register">
        还没有账号？<a href="#/register">立即注册</a>
      </div>
    </Form>
  );
}

export default LoginForm;
