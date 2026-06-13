// src/pages/Builds/detail.jsx
import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Tag, Button, Space, Steps, Spin } from 'antd';
import { useParams } from 'umi';
import { getBuild, getBuildLogs, cancelBuild, retryBuild } from '@/services/build';
import PermissionButton from '@/components/PermissionButton';

const statusMap = {
  pending: { text: '排队中', color: 'default' },
  running: { text: '构建中', color: 'blue' },
  success: { text: '成功', color: 'green' },
  failed: { text: '失败', color: 'red' },
  cancelled: { text: '已取消', color: 'gray' },
};

export function BuildDetail() {
  const { id } = useParams();
  const [build, setBuild] = useState(null);
  const [logs, setLogs] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBuild = async () => {
    const res = await getBuild(id);
    if (res.code === 0) {
      setBuild(res.data);
    }
    setLoading(false);
  };

  const fetchLogs = async () => {
    const res = await getBuildLogs(id);
    if (res.code === 0) {
      setLogs(res.data.logs || '');
    }
  };

  useEffect(() => {
    fetchBuild();
    fetchLogs();
  }, [id]);

  const handleCancel = async () => {
    setActionLoading(true);
    await cancelBuild(id);
    setActionLoading(false);
    fetchBuild();
  };

  const handleRetry = async () => {
    setActionLoading(true);
    await retryBuild(id);
    setActionLoading(false);
    fetchBuild();
  };

  if (loading) return <Spin />;
  if (!build) return <div>构建不存在</div>;

  const statusItem = statusMap[build.status] || { text: build.status, color: 'default' };

  return (
    <div>
      <Card title={`构建 #${build.buildNumber}`} extra={
        <Space>
          <PermissionButton
            permission="canTriggerBuild"
            mode="disabled"
            onClick={handleCancel}
            loading={actionLoading}
          >
            取消
          </PermissionButton>
          <PermissionButton
            permission="canTriggerBuild"
            onClick={handleRetry}
            loading={actionLoading}
          >
            重试
          </PermissionButton>
        </Space>
      }>
        <Descriptions>
          <Descriptions.Item label="项目">{build.projectName}</Descriptions.Item>
          <Descriptions.Item label="流水线">{build.pipelineName}</Descriptions.Item>
          <Descriptions.Item label="分支">{build.branch}</Descriptions.Item>
          <Descriptions.Item label="提交">{build.commitHash?.substring(0, 8)}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusItem.color}>{statusItem.text}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="触发者">{build.triggerBy}</Descriptions.Item>
          <Descriptions.Item label="耗时">{build.duration}s</Descriptions.Item>
          <Descriptions.Item label="开始时间">{build.startedAt}</Descriptions.Item>
          <Descriptions.Item label="结束时间">{build.finishedAt}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="构建日志" style={{ marginTop: 16 }}>
        <pre style={{ background: '#f5f5f5', padding: 16, maxHeight: 400, overflow: 'auto' }}>
          {logs || '暂无日志'}
        </pre>
      </Card>
    </div>
  );
}

export default BuildDetail;
