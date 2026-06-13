import React from 'react';
import { history,Outlet } from 'umi';
import { useLocation } from 'react-router-dom';
import { Layout, Menu, Breadcrumb, Avatar, Dropdown, Badge, Space } from 'antd';
import {
  DashboardOutlined,
  ProjectOutlined,
  BuildOutlined,
  EnvironmentOutlined,
  BellOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  SafetyOutlined,
  UserAddOutlined,
  TeamOutlined,
  KeyOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  ProfileOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

interface BasicLayoutProps {
  children?: React.ReactNode;
}

export function BasicLayout(props: BasicLayoutProps) {
  const location = useLocation();
  const initialState = (global && global.__initialState) ? global.__initialState : {};
  const userInfo = initialState.userInfo || {};
  const permissions = initialState.permissions || [];

  const hasPermission = (permission: string) => {
    return permissions.includes(permission) || permissions.includes('*');
  };

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/projects', icon: <ProjectOutlined />, label: '项目' },
    { key: '/pipelines', icon: <BuildOutlined />, label: '流水线' },
    { key: '/builds', icon: <BuildOutlined />, label: '构建' },
    { key: '/environments', icon: <EnvironmentOutlined />, label: '环境' },
    {
      key: 'system',
      icon: <SettingOutlined />,
      label: '系统设置',
      children: [
        { key: '/system/settings', icon: <SettingOutlined />, label: '系统配置' },
        { key: '/system/audit-logs', icon: <FileTextOutlined />, label: '审计日志' },
        { key: '/system/users', icon: <UserAddOutlined />, label: '用户管理' },
        { key: '/system/roles', icon: <TeamOutlined />, label: '角色管理' },
        { key: '/system/permissions', icon: <SafetyOutlined />, label: '权限管理' },
        { key: '/system/git-credentials', icon: <KeyOutlined />, label: 'Git 凭据' },
      ],
    },
    { key: '/help', icon: <QuestionCircleOutlined />, label: '帮助中心' },
  ];

  const userMenuItems = [
    { key: '/profile', icon: <ProfileOutlined />, label: '个人中心' },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      localStorage.removeItem('cicd_token');
      localStorage.removeItem('cicd_user_info');
      history.push('/login');
    } else {
      history.push(key);
    }
  };

  const getBreadcrumbItems = () => {
    const pathSnippets = history.location.pathname.split('/').filter((i: string) => i);
    const items = [{ title: '首页', href: '/dashboard' }];
    const labelMap: Record<string, string> = {
      'dashboard': '仪表盘',
      'projects': '项目',
      'pipelines': '流水线',
      'builds': '构建',
      'environments': '环境',
      'notifications': '通知',
      'profile': '个人中心',
      'help': '帮助中心',
      'system': '系统设置',
      'settings': '系统配置',
      'audit-logs': '审计日志',
      'users': '用户管理',
      'roles': '角色管理',
      'permissions': '权限管理',
      'git-credentials': 'Git 凭据',
      'create': '创建',
      'edit': '编辑',
      'detail': '详情',
      'members': '成员管理',
    };
    pathSnippets.forEach((snippet: string, index: number) => {
      const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
      items.push({
        title: labelMap[snippet] || snippet,
        href: url,
      });
    });
    return items;
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint="lg"
        collapsedWidth="80"
        style={{ background: '#001529' }}
      >
        <div className="logo" style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            width: 32,
            height: 32,
            background: '#1890ff',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: 18,
          }}>
            CI
          </div>
          <span style={{ color: '#fff', marginLeft: 8, fontSize: 16, fontWeight: 500 }}>
            CI/CD 平台
          </span>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>

      <Layout>
        <Header style={{ padding: '0 16px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
          <Breadcrumb items={getBreadcrumbItems()} />

          <Space size="large">
            <Badge count={0} size="small">
              <BellOutlined
                style={{ fontSize: 18, cursor: 'pointer' }}
                onClick={() => history.push('/notifications')}
              />
            </Badge>

            <Dropdown menu={{ items: userMenuItems, onClick: handleMenuClick }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar src={userInfo?.avatar} icon={<UserOutlined />} />
                <span>{userInfo?.nickname || userInfo?.username}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content style={{ margin: 16 }}>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: '#fff',
              borderRadius: 8,
            }}
          >
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

export default BasicLayout;
