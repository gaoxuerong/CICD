// src/pages/Pipelines/edit.jsx
import React, { useEffect } from 'react';
import { Card, Form, Input, Select, Button, message, Space } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'umi';
import { getPipeline, updatePipeline } from '@/services/pipeline';

const triggerTypeOptions = [
  { value: 'manual', label: '手动触发' },
  { value: 'push', label: '代码推送' },
  { value: 'merge_request', label: '合并请求' },
  { value: 'schedule', label: '定时任务' },
];

export function PipelineEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);
  const [fetchLoading, setFetchLoading] = React.useState(true);

  const fetchData = async () => {
    setFetchLoading(true);
    try {
      const res = await getPipeline(id);
      if (res.code === 0) {
        form.setFieldsValue(res.data);
      }
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await updatePipeline(id, values);
      if (res.code === 0) {
        message.success('更新成功');
        navigate('/pipelines');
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
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/pipelines')}>
          返回列表
        </Button>
      </div>

      <Card title="编辑流水线">
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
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
                保存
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

export default PipelineEdit;
