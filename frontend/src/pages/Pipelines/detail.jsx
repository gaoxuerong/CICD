// src/pages/Pipelines/detail.jsx
import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Button, Space, Table, Tag, Switch } from 'antd';
import { useParams, useNavigate } from 'umi';
import { getPipeline, togglePipeline } from '@/services/pipeline';
import PermissionButton from '@/components/PermissionButton';

const triggerTypeMap = {
  manual: { text: '手动触发', color: 'default' },
  push: { text: '代码推送', color: 'blue' },
  merge_request: { text: '合并请求', color: 'purple' },
  schedule: { text: '定时任务', color: 'orange' },
};

export function PipelineDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pipeline, setPipeline] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPipeline = async () => {
    setLoading(true);
    const res = await getPipeline(id);
    if (res.code === 0) {
      setPipeline(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPipeline();
  }, [id]);

  const handleToggle = async (checked) => {
    await togglePipeline(id, checked ? 'enabled' : 'disabled');
    fetchPipeline();
  };

  if (loading) return <div>加载中...</div>;
  if (!pipeline) return <div>流水线不存在</div>;

  const triggerItem = triggerTypeMap[pipeline.triggerType] || { text: pipeline.triggerType, color: 'default' };

  return (
    <div>
      <Card title={pipeline.name} extra={
        <Space>
          <PermissionButton
            permission="canTogglePipeline"
            mode="disabled"
          >
            <Switch
              checked={pipeline.status === 'enabled'}
              onChange={handleToggle}
              checkedChildren="启用"
              unCheckedChildren="禁用"
            />
          </PermissionButton>
          <PermissionButton
            permission="canManagePipeline"
            onClick={() => navigate(`/pipelines/${id}/edit`)}
          >
            编辑
          </PermissionButton>
        </Space>
      }>
        <Descriptions>
          <Descriptions.Item label="所属项目">{pipeline.projectName}</Descriptions.Item>
          <Descriptions.Item label="分支过滤">{pipeline.branchFilter}</Descriptions.Item>
          <Descriptions.Item label="触发类型">
            <Tag color={triggerItem.color}>{triggerItem.text}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={pipeline.status === 'enabled' ? 'green' : 'red'}>
              {pipeline.status === 'enabled' ? '启用' : '禁用'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="环境">{pipeline.envName}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{pipeline.createdAt}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="阶段配置" style={{ marginTop: 16 }}>
        <pre>{JSON.stringify(JSON.parse(pipeline.stages || '[]'), null, 2)}</pre>
      </Card>

      <Card title="最近构建" style={{ marginTop: 16 }}>
        <Table
          dataSource={pipeline.recentBuilds || []}
          rowKey="id"
          pagination={false}
          columns={[
            { title: '构建号', dataIndex: 'buildNumber', width: 100 },
            { title: '分支', dataIndex: 'branch' },
            { title: '状态', dataIndex: 'status' },
            { title: '提交信息', dataIndex: 'commitMessage', ellipsis: true },
            { title: '触发者', dataIndex: 'triggerBy' },
            { title: '时间', dataIndex: 'finishedAt' },
          ]}
        />
      </Card>
    </div>
  );
}

export default PipelineDetail;
