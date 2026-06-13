// src/pages/Login/index.jsx
import React from 'react';
import { Card, Typography, Space } from 'antd';
import LoginForm from './LoginForm';
import './index.less';

const { Title, Text } = Typography;

export function Login() {
  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-content">
          <Card className="login-card">
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div className="login-header">
                <div className="logo">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <rect width="48" height="48" rx="8" fill="#1890ff"/>
                    <path d="M14 24L20 30L34 16" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <Title level={2} className="login-title">CI/CD 平台</Title>
                <Text type="secondary">持续集成与持续交付平台</Text>
              </div>
              <LoginForm />
            </Space>
          </Card>
          <Text type="secondary" className="login-footer">
            © 2024 CI/CD Platform. All rights reserved.
          </Text>
        </div>
      </div>
    </div>
  );
}

export default Login;
