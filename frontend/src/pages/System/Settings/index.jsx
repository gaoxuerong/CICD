// src/pages/System/Settings/index.jsx
import React, { useState } from 'react';
import { Card, Form, Input, Button, Switch, message } from 'antd';
import request from '@/utils/request';

export function SystemSettings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const fetchSettings = async () => {
    const res = await request.get('/settings');
    if (res.code === 0) {
      form.setFieldsValue(res.data);
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await request.put('/settings', values);
      if (res.code === 0) {
        message.success('保存成功');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="系统设置">
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="站点名称" name="siteName">
          <Input />
        </Form.Item>
        <Form.Item label="SMTP 主机" name="smtpHost">
          <Input />
        </Form.Item>
        <Form.Item label="SMTP 端口" name="smtpPort">
          <Input type="number" />
        </Form.Item>
        <Form.Item label="发件人邮箱" name="smtpFrom">
          <Input />
        </Form.Item>
        <Form.Item label="最大构建超时(分钟)" name="maxBuildTimeout">
          <Input type="number" />
        </Form.Item>
        <Form.Item label="默认分支" name="defaultBranch">
          <Input />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            保存设置
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default SystemSettings;
