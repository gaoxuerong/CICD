#!/bin/bash

# CICD2 快速启动脚本
# 自动创建目录并启动所有服务

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CICD2_DIR="$PROJECT_ROOT/CICD2"

echo "🚀 正在设置 CICD2..."

# 1. 创建目录
echo "📁 创建目录..."
mkdir -p "$CICD2_DIR"

# 2. 复制代码
echo "📦 复制代码..."

if [ -d "$PROJECT_ROOT/backend-go" ] && [ ! -d "$CICD2_DIR/backend" ]; then
    cp -r "$PROJECT_ROOT/backend-go" "$CICD2_DIR/backend"
    echo "✅ 后端代码已复制"
fi

if [ -d "$PROJECT_ROOT/frontend-vue3" ] && [ ! -d "$CICD2_DIR/frontend" ]; then
    cp -r "$PROJECT_ROOT/frontend-vue3" "$CICD2_DIR/frontend"
    echo "✅ 前端代码已复制"
fi

# 3. 检查并启动后端
echo "🔧 启动后端服务..."

if ! command -v go &> /dev/null; then
    echo "⚠️  未检测到 Go，使用 Docker 部署后端..."
    cd "$CICD2_DIR/backend"
    docker-compose up -d
else
    cd "$CICD2_DIR/backend"
    go mod download 2>/dev/null || true
    go build -o cicd-server main.go 2>/dev/null || true
    nohup ./cicd-server > server.log 2>&1 &
    echo $! > server.pid
    echo "✅ 后端已启动 (PID: $(cat server.pid))"
fi

# 4. 检查并启动前端
echo "🎨 启动前端服务..."

if ! command -v npm &> /dev/null; then
    echo "⚠️  未检测到 Node.js，使用 Docker 部署前端..."
    cd "$CICD2_DIR/frontend"
    docker build -t cicd-frontend . 2>/dev/null || true
    docker run -d --name cicd-frontend -p 3000:3000 --restart unless-stopped cicd-frontend 2>/dev/null || \
    docker start cicd-frontend 2>/dev/null || true
else
    cd "$CICD2_DIR/frontend"
    npm install > /dev/null 2>&1 || true
    npm run dev > frontend.log 2>&1 &
    echo $! > frontend.pid
    echo "✅ 前端已启动 (PID: $(cat frontend.pid))"
fi

# 5. 等待服务启动
echo "⏳ 等待服务启动..."
sleep 3

# 6. 检查服务状态
echo ""
echo "🎉 部署完成！"
echo "=================================="
echo "后端 API:   http://localhost:8080"
echo "前端界面:   http://localhost:3000"
echo "健康检查:   http://localhost:8080/health"
echo "=================================="
echo ""
echo "📝 日志文件:"
echo "  后端: $CICD2_DIR/backend/server.log"
echo "  前端: $CICD2_DIR/frontend/frontend.log"
echo ""
echo "🚀 常用命令:"
echo "  停止所有服务: $CICD2_DIR/backend/deploy.sh (选项 6)"
echo "  查看状态:     $CICD2_DIR/backend/deploy.sh (选项 5)"
echo "  重新部署:     $CICD2_DIR/backend/deploy.sh (选项 7)"
echo ""
