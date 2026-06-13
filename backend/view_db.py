#!/usr/bin/env python3
import pymysql

def view_database():
    # 连接数据库
    connection = pymysql.connect(
        host='localhost',
        user='root',
        password='',
        database='cicd',
        charset='utf8mb4'
    )
    
    try:
        with connection.cursor(pymysql.cursors.DictCursor) as cursor:
            # 显示主菜单
            print("\n" + "="*60)
            print("🔍 CI/CD 平台数据库查看工具")
            print("="*60)
            
            while True:
                print("\n请选择要查看的内容：")
                print("1. 所有表")
                print("2. 用户列表")
                print("3. 权限列表")
                print("4. 角色列表")
                print("5. 审计日志")
                print("6. Git 凭据")
                print("7. 项目列表")
                print("8. 流水线列表")
                print("9. 构建列表")
                print("10. 环境列表")
                print("11. 通知列表")
                print("0. 退出")
                
                choice = input("\n请输入选项: ").strip()
                
                if choice == '0':
                    print("\n再见！👋")
                    break
                
                tables = {
                    '1': ('所有表', 'SHOW TABLES'),
                    '2': ('用户列表', 'SELECT id, username, email, nickname, role, status, is_superuser, last_login_at, created_at FROM users'),
                    '3': ('权限列表', 'SELECT id, code, name, resource, action, description FROM permissions'),
                    '4': ('角色列表', 'SELECT id, code, name, description, level, is_system, permissions FROM roles'),
                    '5': ('审计日志', 'SELECT id, username, action, target_type, target_name, ip, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 20'),
                    '6': ('Git 凭据', 'SELECT id, name, type, username, description, created_at FROM git_credentials'),
                    '7': ('项目列表', 'SELECT id, name, description, git_url, language, status, created_at FROM projects'),
                    '8': ('流水线列表', 'SELECT id, name, project_id, trigger_type, status, last_build_at, created_at FROM pipelines'),
                    '9': ('构建列表', 'SELECT id, build_number, pipeline_id, status, branch, commit_message, trigger_by, duration, created_at FROM builds ORDER BY created_at DESC LIMIT 20'),
                    '10': ('环境列表', 'SELECT id, name, type, project_id, deploy_url, status, created_at FROM environments'),
                    '11': ('通知列表', 'SELECT id, user_id, title, content, is_read, created_at FROM notifications ORDER BY created_at DESC LIMIT 20'),
                }
                
                if choice in tables:
                    title, query = tables[choice]
                    print(f"\n{'='*60}")
                    print(f"📊 {title}")
                    print('='*60)
                    
                    cursor.execute(query)
                    results = cursor.fetchall()
                    
                    if not results:
                        print("没有数据")
                    else:
                        for i, row in enumerate(results, 1):
                            print(f"\n【{i}】")
                            for key, value in row.items():
                                print(f"  {key}: {value}")
                        
                        print(f"\n总计: {len(results)} 条记录")
                
                else:
                    print("\n❌ 无效选项，请重新选择")

    finally:
        connection.close()

if __name__ == "__main__":
    view_database()
