import { Card, Row, Col, Statistic, Table, Tag } from 'antd';
import {
  ProjectOutlined,
  BuildOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';

const statusMap = {
  success: { text: '成功', color: 'green' },
  failed: { text: '失败', color: 'red' },
  running: { text: '运行中', color: 'blue' },
  pending: { text: '排队中', color: 'default' },
};

const mockRecentBuilds = [
  {
    id: '1',
    buildNumber: '#42',
    projectName: '项目A',
    pipelineName: '主构建',
    status: 'success',
    duration: 120,
    startedAt: '2024-01-01 10:00:00',
  },
  {
    id: '2',
    buildNumber: '#41',
    projectName: '项目B',
    pipelineName: '测试构建',
    status: 'failed',
    duration: 80,
    startedAt: '2024-01-01 09:00:00',
  },
  {
    id: '3',
    buildNumber: '#40',
    projectName: '项目A',
    pipelineName: '主构建',
    status: 'running',
    duration: 60,
    startedAt: '2024-01-01 08:00:00',
  },
];

export default function Dashboard() {
  const stats = {
    totalProjects: 10,
    totalPipelines: 20,
    todaySuccess: 5,
    todayFailed: 1,
  };
  const recentBuilds = mockRecentBuilds;

  const columns = [
    { title: '构建号', dataIndex: 'buildNumber', key: 'buildNumber', width: 100 },
    { title: '项目', dataIndex: 'projectName', key: 'projectName' },
    { title: '流水线', dataIndex: 'pipelineName', key: 'pipelineName' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const item = statusMap[status] || { text: status, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '耗时', dataIndex: 'duration', key: 'duration', render: (s) => `${s}s` },
    { title: '时间', dataIndex: 'startedAt', key: 'startedAt' },
  ];

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>仪表盘</h1>

      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="项目总数"
              value={stats.totalProjects || 0}
              prefix={<ProjectOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="流水线总数"
              value={stats.totalPipelines || 0}
              prefix={<BuildOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日构建成功"
              value={stats.todaySuccess || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日构建失败"
              value={stats.todayFailed || 0}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="最近构建" style={{ marginTop: 24 }}>
        <Table
          columns={columns}
          dataSource={recentBuilds}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
}
