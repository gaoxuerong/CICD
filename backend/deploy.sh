#!/bin/bash

# CICD2 一键部署脚本
# 用于部署基于 Go + Gin 后端和 Vue 3 前端的 CI/CD 平台

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CICD2_DIR="$PROJECT_ROOT/CICD2"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}    CICD2 一键部署脚本${NC}"
echo -e "${BLUE}    Go + Gin 后端 | Vue 3 前端${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 检查是否已创建 CICD2 目录
if [ ! -d "$CICD2_DIR" ]; then
    echo -e "${YELLOW}检测到 CICD2 目录不存在，正在创建...${NC}"
    
    # 创建 CICD2 目录
    mkdir -p "$CICD2_DIR"
    
    # 复制后端代码
    if [ -d "$PROJECT_ROOT/backend-go" ]; then
        echo -e "${BLUE}复制后端代码...${NC}"
        cp -r "$PROJECT_ROOT/backend-go" "$CICD2_DIR/backend"
    else
        echo -e "${RED}错误: 找不到 backend-go 目录${NC}"
        exit 1
    fi
    
    # 复制前端代码
    if [ -d "$PROJECT_ROOT/frontend-vue3" ]; then
        echo -e "${BLUE}复制前端代码...${NC}"
        cp -r "$PROJECT_ROOT/frontend-vue3" "$CICD2_DIR/frontend"
    else
        echo -e "${RED}错误: 找不到 frontend-vue3 目录${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}CICD2 目录创建完成${NC}"
else
    echo -e "${GREEN}CICD2 目录已存在，跳过复制${NC}"
fi

echo ""
echo -e "${BLUE}请选择部署方式：${NC}"
echo "1) Docker Compose 部署（推荐）"
echo "2) 传统部署（后端 Go + 前端 Node）"
echo "3) 仅启动后端"
echo "4) 仅启动前端"
echo "5) 查看服务状态"
echo "6) 停止所有服务"
echo "7) 清理并重新部署"
echo ""
read -p "请输入选项 [1-7]: " choice

case $choice in
    1)
        echo -e "${BLUE}========================================${NC}"
        echo -e "${BLUE}    Docker Compose 部署${NC}"
        echo -e "${BLUE}========================================${NC}"
        
        # 检查 Docker 是否安装
        if ! command -v docker &> /dev/null; then
            echo -e "${RED}错误: Docker 未安装${NC}"
            exit 1
        fi
        
        # 检查 Docker Compose 是否安装
        if ! command -v docker-compose &> /dev/null; then
            echo -e "${RED}错误: Docker Compose 未安装${NC}"
            exit 1
        fi
        
        echo -e "${BLUE}构建并启动所有服务...${NC}"
        
        # 启动后端服务
        echo -e "${YELLOW}启动后端服务...${NC}"
        cd "$CICD2_DIR/backend"
        docker-compose up -d --build
        
        # 启动前端服务
        echo -e "${YELLOW}启动前端服务...${NC}"
        cd "$CICD2_DIR/frontend"
        docker build -t cicd-frontend .
        docker run -d --name cicd-frontend -p 3000:3000 --restart unless-stopped cicd-frontend || \
        docker start cicd-frontend || true
        
        echo ""
        echo -e "${GREEN}========================================${NC}"
        echo -e "${GREEN}    部署完成！${NC}"
        echo -e "${GREEN}========================================${NC}"
        echo ""
        echo -e "后端 API:   ${BLUE}http://localhost:8080${NC}"
        echo -e "前端界面:   ${BLUE}http://localhost:3000${NC}"
        echo -e "健康检查:   ${BLUE}http://localhost:8080/health${NC}"
        echo ""
        ;;
        
    2)
        echo -e "${BLUE}========================================${NC}"
        echo -e "${BLUE}    传统部署${NC}"
        echo -e "${BLUE}========================================${NC}"
        
        # 后端部署
        echo -e "${YELLOW}部署后端...${NC}"
        cd "$CICD2_DIR/backend"
        
        if ! command -v go &> /dev/null; then
            echo -e "${RED}错误: Go 未安装${NC}"
            exit 1
        fi
        
        echo -e "${BLUE}下载 Go 依赖...${NC}"
        go mod download
        
        echo -e "${BLUE}编译后端...${NC}"
        go build -o cicd-server main.go
        
        echo -e "${BLUE}启动后端服务...${NC}"
        nohup ./cicd-server > server.log 2>&1 &
        echo $! > server.pid
        
        # 前端部署
        echo -e "${YELLOW}部署前端...${NC}"
        cd "$CICD2_DIR/frontend"
        
        if ! command -v npm &> /dev/null; then
            echo -e "${RED}错误: Node.js/NPM 未安装${NC}"
            exit 1
        fi
        
        echo -e "${BLUE}安装前端依赖...${NC}"
        npm install
        
        echo -e "${BLUE}启动前端服务...${NC}"
        npm run dev > frontend.log 2>&1 &
        echo $! > frontend.pid
        
        echo ""
        echo -e "${GREEN}========================================${NC}"
        echo -e "${GREEN}    部署完成！${NC}"
        echo -e "${GREEN}========================================${NC}"
        echo ""
        echo -e "后端 API:   ${BLUE}http://localhost:8080${NC}"
        echo -e "前端界面:   ${BLUE}http://localhost:3000${NC}"
        echo ""
        echo -e "日志文件:"
        echo -e "  后端: $CICD2_DIR/backend/server.log"
        echo -e "  前端: $CICD2_DIR/frontend/frontend.log"
        echo ""
        ;;
        
    3)
        echo -e "${BLUE}启动后端服务...${NC}"
        cd "$CICD2_DIR/backend"
        
        if ! command -v go &> /dev/null; then
            echo -e "${RED}错误: Go 未安装${NC}"
            exit 1
        fi
        
        go mod download
        go build -o cicd-server main.go
        nohup ./cicd-server > server.log 2>&1 &
        echo $! > server.pid
        
        echo -e "${GREEN}后端服务已启动${NC}"
        echo -e "后端 API: ${BLUE}http://localhost:8080${NC}"
        ;;
        
    4)
        echo -e "${BLUE}启动前端服务...${NC}"
        cd "$CICD2_DIR/frontend"
        
        if ! command -v npm &> /dev/null; then
            echo -e "${RED}错误: Node.js/NPM 未安装${NC}"
            exit 1
        fi
        
        npm install
        npm run dev > frontend.log 2>&1 &
        echo $! > frontend.pid
        
        echo -e "${GREEN}前端服务已启动${NC}"
        echo -e "前端界面: ${BLUE}http://localhost:3000${NC}"
        ;;
        
    5)
        echo -e "${BLUE}检查服务状态...${NC}"
        echo ""
        
        # 检查后端
        echo -e "${YELLOW}后端服务:${NC}"
        if curl -s http://localhost:8080/health > /dev/null 2>&1; then
            echo -e "${GREEN}✓ 后端运行正常${NC}"
        else
            echo -e "${RED}✗ 后端未运行${NC}"
        fi
        
        # 检查前端
        echo -e "${YELLOW}前端服务:${NC}"
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            echo -e "${GREEN}✓ 前端运行正常${NC}"
        else
            echo -e "${RED}✗ 前端未运行${NC}"
        fi
        
        echo ""
        ;;
        
    6)
        echo -e "${YELLOW}停止所有服务...${NC}"
        
        # 停止后端
        if [ -f "$CICD2_DIR/backend/server.pid" ]; then
            kill $(cat "$CICD2_DIR/backend/server.pid") 2>/dev/null || true
            rm -f "$CICD2_DIR/backend/server.pid"
            echo -e "${GREEN}后端已停止${NC}"
        fi
        
        # 停止前端
        if [ -f "$CICD2_DIR/frontend/frontend.pid" ]; then
            kill $(cat "$CICD2_DIR/frontend/frontend.pid") 2>/dev/null || true
            rm -f "$CICD2_DIR/frontend/frontend.pid"
            echo -e "${GREEN}前端已停止${NC}"
        fi
        
        # 停止 Docker 容器
        docker stop cicd-backend cicd-frontend 2>/dev/null || true
        docker rm cicd-backend cicd-frontend 2>/dev/null || true
        
        echo -e "${GREEN}所有服务已停止${NC}"
        ;;
        
    7)
        echo -e "${YELLOW}清理并重新部署...${NC}"
        
        # 停止所有服务
        echo -e "${BLUE}停止所有服务...${NC}"
        if [ -f "$CICD2_DIR/backend/server.pid" ]; then
            kill $(cat "$CICD2_DIR/backend/server.pid") 2>/dev/null || true
            rm -f "$CICD2_DIR/backend/server.pid"
        fi
        
        if [ -f "$CICD2_DIR/frontend/frontend.pid" ]; then
            kill $(cat "$CICD2_DIR/frontend/frontend.pid") 2>/dev/null || true
            rm -f "$CICD2_DIR/frontend/frontend.pid"
        fi
        
        # 清理 Docker
        docker stop cicd-backend cicd-frontend 2>/dev/null || true
        docker rm cicd-backend cicd-frontend 2>/dev/null || true
        
        # 清理日志和构建文件
        rm -f "$CICD2_DIR/backend/server.log"
        rm -f "$CICD2_DIR/frontend/frontend.log"
        rm -f "$CICD2_DIR/backend/cicd-server"
        
        echo -e "${GREEN}清理完成${NC}"
        
        # 重新部署
        echo -e "${BLUE}重新部署...${NC}"
        read -p "是否使用 Docker 部署？[y/N]: " use_docker
        
        if [[ $use_docker =~ ^[Yy]$ ]]; then
            cd "$CICD2_DIR/backend"
            docker-compose up -d --build
            cd "$CICD2_DIR/frontend"
            docker build -t cicd-frontend .
            docker run -d --name cicd-frontend -p 3000:3000 --restart unless-stopped cicd-frontend
        else
            cd "$CICD2_DIR/backend"
            go mod download
            go build -o cicd-server main.go
            nohup ./cicd-server > server.log 2>&1 &
            echo $! > server.pid
            
            cd "$CICD2_DIR/frontend"
            npm install
            npm run dev > frontend.log 2>&1 &
            echo $! > frontend.pid
        fi
        
        echo ""
        echo -e "${GREEN}重新部署完成！${NC}"
        ;;
        
    *)
        echo -e "${RED}无效