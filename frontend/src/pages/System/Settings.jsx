// src/pages/System/Settings.jsx
import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Switch, message, Space } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import { getSystemSettings, updateSystemSettings } from '@/services/system';

export function SystemSettings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const fetchSettings = async () => {
    setFetchLoading(true);
    try {
      const res = await getSystemSettings();
      if (res.code === 0) {
        form.setFieldsValue(res.data);
      }
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await updateSystemSettings(values);
      if (res.code === 0) {
        message.success('系统设置已更新');
        fetchSettings();
      } else {
        message.error(res.message || '更新失败');
      }
    } catch (error) {
      message.error('更新失败');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <div>加载中...</div>;
  }

  return (
    <Card title={<><SettingOutlined /> 系统配置</>}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        style={{ maxWidth: 600 }}
      >
        <Form.Item label="平台名称" name="platformName" rules={[{ required: true }]}>
          <Input placeholder="输入平台名称" />
        </Form.Item>
        <Form.Item label="默认构建超时(分钟)" name="defaultBuildTimeout" rules={[{ required: true }]}>
          <Input type="number" min="1" placeholder="输入默认超时时间" />
        </Form.Item>
        <Form.Item label="启用邮件通知" name="enableEmailNotification" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="启用Slack通知" name="enableSlackNotification" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="默认部署环境" name="defaultDeployEnvironment">
          <Input placeholder="输入默认部署环境" />
        </Form.Item>
        <Form.Item label="构建日志保留天数" name="buildLogRetentionDays" rules={[{ required: true }]}>
          <Input type="number" min="1" placeholder="输入保留天数" />
        </Form.Item>
        <Form.Item label="最大并发构建数" name="maxConcurrentBuilds" rules={[{ required: true }]}>
          <Input type="number" min="1" placeholder="输入最大并发数" />
        </Form.Item>
        <Form.Item label="SMTP服务器" name="smtpServer">
          <Input placeholder="输入SMTP服务器地址" />
        </Form.Item>
        <Form.Item label="SMTP端口" name="smtpPort">
          <Input type="number" placeholder="输入SMTP端口" />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存设置
            </Button>
            <Button onClick={fetchSettings}>重置</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default SystemSettings;
