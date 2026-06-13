// src/pages/Projects/detail.jsx
import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Button, Space, Table, Tag } from 'antd';
import { useParams, useNavigate } from 'umi';
import { getProject } from '@/services/project';

export function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProject = async () => {
    setLoading(true);
    const res = await getProject(id);
    if (res.code === 0) {
      setProject(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  if (loading) return <div>加载中...</div>;
  if (!project) return <div>项目不存在</div>;

  return (
    <div>
      <Card title={project.name} extra={
        <Space>
          <Button onClick={() => navigate(`/projects/${id}/members`)}>成员管理</Button>
          <Button type="primary">编辑</Button>
        </Space>
      }>
        <Descriptions>
          <Descriptions.Item label="描述">{project.description}</Descriptions.Item>
          <Descriptions.Item label="Git URL">{project.gitUrl}</Descriptions.Item>
          <Descriptions.Item label="默认分支">{project.defaultBranch}</Descriptions.Item>
          <Descriptions.Item label="语言">{project.language}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={project.status === 'active' ? 'green' : 'red'}>{project.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">{project.createdAt}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="最近构建" style={{ marginTop: 16 }}>
        <Table
          dataSource={[]}
          rowKey="id"
          pagination={false}
          columns={[
            { title: '构建号', dataIndex: 'buildNumber' },
            { title: '分支', dataIndex: 'branch' },
            { title: '状态', dataIndex: 'status' },
            { title: '时间', dataIndex: 'createdAt' },
          ]}
        />
      </Card>
    </div>
  );
}

export default ProjectDetail;
