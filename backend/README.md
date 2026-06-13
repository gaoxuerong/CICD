# CI/CD Platform Backend

基于 FastAPI 的 CI/CD 平台后端服务

## 技术栈

- **框架**: FastAPI
- **数据库**: SQLite (开发环境) / MySQL (生产环境)
- **认证**: JWT (JSON Web Tokens)
- **密码加密**: bcrypt

## 项目结构

```
backend/
├── app/
│   ├── api/              # API 路由
│   │   ├── auth.py       # 认证相关 API
│   │   ├── system.py     # 系统管理 API
│   │   └── resources.py  # 资源管理 API
│   ├── core/             # 核心配置
│   │   ├── config.py     # 应用配置
│   │   ├── database.py   # 数据库连接
│   │   └── security.py   # 安全工具
│   ├── models/           # 数据库模型
│   │   └── user.py       # 用户及相关模型
│   ├── schemas/          # Pydantic 模型
│   │   ├── user.py       # 用户 Schema
│   │   └── system.py     # 系统管理 Schema
│   └── main.py          # 应用入口
├── init_db.py           # 数据库初始化脚本
├── requirements.txt     # Python 依赖
└── .env                # 环境变量
```

## 快速开始

### 1. 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 初始化数据库

```bash
python init_db.py
```

这将创建：
- 管理员账户 (admin / admin123)
- 测试账户 (user / user123)
- 默认权限
- 默认角色

### 3. 启动服务

```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8080
```

或直接运行：

```bash
python app/main.py
```

### 4. 访问 API

- API 文档: http://localhost:8080/docs
- 健康检查: http://localhost:8080/health

## API 端点

### 认证
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/refresh` - 刷新 Token
- `GET /api/auth/profile` - 获取当前用户信息
- `PUT /api/auth/profile` - 更新个人资料

### 用户管理
- `GET /api/users` - 获取用户列表
- `POST /api/users` - 创建用户
- `PUT /api/users/{id}` - 更新用户
- `DELETE /api/users/{id}` - 删除用户

### 角色管理
- `GET /api/roles` - 获取角色列表
- `GET /api/roles/{code}` - 获取角色详情
- `PUT /api/roles/{code}/permissions` - 更新角色权限

### 权限管理
- `GET /api/permissions/grouped` - 获取权限列表（按资源分组）

### 审计日志
- `GET /api/audit-logs` - 获取审计日志

### Git 凭据
- `GET /api/git-credentials` - 获取 Git 凭据列表
- `POST /api/git-credentials` - 创建 Git 凭据
- `PUT /api/git-credentials/{id}` - 更新 Git 凭据
- `DELETE /api/git-credentials/{id}` - 删除 Git 凭据

### 项目
- `GET /api/projects` - 获取项目列表
- `GET /api/projects/{id}` - 获取项目详情

### 流水线
- `GET /api/pipelines` - 获取流水线列表
- `GET /api/pipelines/{id}` - 获取流水线详情

### 构建
- `GET /api/builds` - 获取构建列表
- `GET /api/builds/{id}` - 获取构建详情

### 环境
- `GET /api/environments` - 获取环境列表

### 通知
- `GET /api/notifications` - 获取通知列表
- `PUT /api/notifications/{id}/read` - 标记通知为已读
- `PUT /api/notifications/read-all` - 标记所有通知为已读

## 默认账户

- **管理员**: admin / admin123
- **普通用户**: user / user123

## 生产环境部署

1. 安装 MySQL 数据库
2. 修改 `.env` 文件：
   ```
   DATABASE_URL=mysql://user:password@localhost:3306/cicd
   SECRET_KEY=your-secure-secret-key
   ```
3. 运行数据库迁移
4. 使用 Gunicorn + Uvicorn 部署

## 开发

```bash
# 激活虚拟环境（可选）
python -m venv venv
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt

# 初始化数据库
python init_db.py

# 运行开发服务器
uvicorn app.main:app --reload
```
