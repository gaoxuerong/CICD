import { defineConfig } from '@umijs/max';

export default defineConfig({
  routes: [
    {
      path: '/',
      component: '@/layouts/BasicLayout',
      routes: [
        { path: '/', redirect: '/dashboard' },
        { path: '/dashboard', component: '@/pages/Dashboard' },
        { path: '/projects', component: '@/pages/Projects' },
        { path: '/projects/:id', component: '@/pages/Projects/detail' },
        { path: '/projects/:projectId/members', component: '@/pages/Projects/members' },
        { path: '/pipelines', component: '@/pages/Pipelines' },
        { path: '/pipelines/create', component: '@/pages/Pipelines/create' },
        { path: '/pipelines/:id', component: '@/pages/Pipelines/detail' },
        { path: '/pipelines/:id/edit', component: '@/pages/Pipelines/edit' },
        { path: '/builds', component: '@/pages/Builds' },
        { path: '/builds/:id', component: '@/pages/Builds/detail' },
        { path: '/environments', component: '@/pages/Environments' },
        { path: '/notifications', component: '@/pages/Notifications' },
        { path: '/profile', component: '@/pages/Profile' },
        { path: '/help', component: '@/pages/Help' },
        { path: '/system/settings', component: '@/pages/System/Settings' },
        { path: '/system/audit-logs', component: '@/pages/System/AuditLogs' },
        { path: '/system/users', component: '@/pages/System/Users' },
        { path: '/system/roles', component: '@/pages/System/Roles' },
        { path: '/system/permissions', component: '@/pages/System/Permissions' },
        { path: '/system/git-credentials', component: '@/pages/System/GitCredentials' },
      ],
    },
    { path: '/login', component: '@/pages/Login' },
  ],
  npmClient: 'npm',
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    },
    '/socket.io': {
      target: 'http://localhost:8080',
      ws: true,
    },
  },
  mfsu: false,
});
