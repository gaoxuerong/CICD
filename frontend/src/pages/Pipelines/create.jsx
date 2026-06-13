// src/pages/Pipelines/create.jsx
import React from 'react';
import { Card, Form, Input, Select, Button, message, Space } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { createPipeline } from '@/services/pipeline';

const triggerTypeOptions = [
  { value: 'manual', label: '手动触发' },
  { value: 'push', label: '代码推送' },
  { value: 'merge_request', label: '合并请求' },
  { value: 'schedule', label: '定时任务' },
];

export function PipelineCreate() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await createPipeline(values);
      if (res.code === 0) {
        message.success('创建成功');
        navigate('/pipelines');
      }
    } catch (error) {
      message.error('创建失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/pipelines')}>
          返回列表
        </Button>
      </div>

      <Card title="创建流水线">
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
          initialValues={{ triggerType: 'manual' }}
        >
          <Form.Item
            name="name"
            label="流水线名称"
            rules={[{ required: true, message: '请输入流水线名称' }]}
          >
            <Input placeholder="请输入流水线名称" />
          </Form.Item>

          <Form.Item
            name="projectId"
            label="所属项目"
            rules={[{ required: true, message: '请选择项目' }]}
          >
            <Select placeholder="请选择项目" showSearch />
          </Form.Item>

          <Form.Item
            name="branchFilter"
            label="分支过滤"
            rules={[{ required: true, message: '请输入分支过滤规则' }]}
          >
            <Input placeholder="如 main, feature/*" />
          </Form.Item>

          <Form.Item
            name="triggerType"
            label="触发类型"
            rules={[{ required: true, message: '请选择触发类型' }]}
          >
            <Select options={triggerTypeOptions} />
          </Form.Item>

          <Form.Item
            name="envId"
            label="部署环境"
          >
            <Select placeholder="请选择环境" allowClear />
          </Form.Item>

          <Form.Item
            name="stages"
            label="阶段配置 (JSON)"
            rules={[{ required: true, message: '请输入阶段配置' }]}
          >
            <Input.TextArea
              placeholder='{"stages": [{"name": "build", "script": "npm run build"}]}'
              rows={6}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                创建
              </Button>
              <Button onClick={() => navigate('/pipelines')}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

export default PipelineCreate;
