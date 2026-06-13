// src/pages/Help/index.jsx
import React from 'react';
import { Card, Typography, Space, Divider, List } from 'antd';

const { Title, Paragraph } = Typography;

export function Help() {
  return (
    <div>
      <Card title="帮助中心">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={3}>快速入门</Title>
            <Paragraph>
              欢迎使用 CI/CD 平台！以下是一些入门指南。
            </Paragraph>
          </div>

          <Divider />

          <div>
            <Title level={4}>项目管理</Title>
            <List
              size="small"
              bordered
              dataSource={[
                '创建项目：在项目页面点击"创建项目"',
                '配置 Git：为项目配置 Git 仓库地址',
                '管理成员：添加项目成员并分配角色',
              ]}
              renderItem={(item) => <List.Item>{item}</List.Item>}
            />
          </div>

          <Divider />

          <div>
            <Title level={4}>流水线配置</Title>
            <List
              size="small"
              bordered
              dataSource={[
                '创建流水线：在流水线页面点击"创建流水线"',
                '配置触发方式：支持手动、代码推送、合并请求、定时任务',
                '定义阶段：在 stages 配置中定义构建步骤',
              ]}
              renderItem={(item) => <List.Item>{item}</List.Item>}
            />
          </div>

          <Divider />

          <div>
            <Title level={4}>最佳实践</Title>
            <List
              size="small"
              bordered
              dataSource={[
                '使用分支过滤策略限制触发分支',
                '配置多个环境：开发、测试、生产',
                '保护敏感信息，使用环境变量',
                '定期查看构建日志优化构建流程',
              ]}
              renderItem={(item) => <List.Item>{item}</List.Item>}
            />
          </div>
        </Space>
      </Card>
    </div>
  );
}

export default Help;
