import logging

from app.core.database import SessionLocal, Base
from app.models.user import User, Permission, Role
from app.core.security import get_password_hash
from datetime import datetime

logger = logging.getLogger(__name__)

def init_db():
    logger.warning("init_db should only be used for development. Use 'alembic upgrade head' for production.")

    db = SessionLocal()
    
    try:
        existing_user = db.query(User).filter(User.username == "admin").first()
        if not existing_user:
            admin = User(
                username="admin",
                email="admin@example.com",
                nickname="管理员",
                password_hash=get_password_hash("admin123"),
                role="admin",
                is_superuser=True,
                status="active"
            )
            db.add(admin)
            db.commit()
            print("✓ 管理员用户已创建 (username: admin, password: admin123)")
        
        user = User(
            username="user",
            email="user@example.com",
            nickname="普通用户",
            password_hash=get_password_hash("user123"),
            role="user",
            is_superuser=False,
            status="active"
        )
        if not db.query(User).filter(User.username == "user").first():
            db.add(user)
            db.commit()
            print("✓ 测试用户已创建 (username: user, password: user123)")
        
        permissions_data = [
            ("canViewSystemSettings", "查看系统设置", "system", "read", "查看系统设置权限"),
            ("canViewAuditLog", "查看审计日志", "audit", "read", "查看审计日志权限"),
            ("canManageProjectMembers", "管理项目成员", "project", "manage", "管理项目成员权限"),
            ("canViewGitCredential", "查看Git凭据", "git_credential", "read", "查看Git凭据权限"),
            ("canManageGitCredential", "管理Git凭据", "git_credential", "manage", "管理Git凭据权限"),
            ("canManageProject", "管理项目", "project", "manage", "管理项目权限"),
            ("canTriggerBuild", "触发构建", "build", "trigger", "触发构建权限"),
            ("canManagePipeline", "管理流水线", "pipeline", "manage", "管理流水线权限"),
            ("user:read", "查看用户", "user", "read", "查看用户权限"),
            ("user:manage", "管理用户", "user", "manage", "管理用户权限"),
            ("role:read", "查看角色", "role", "read", "查看角色权限"),
            ("role:manage", "管理角色", "role", "manage", "管理角色权限"),
        ]
        
        for code, name, resource, action, description in permissions_data:
            if not db.query(Permission).filter(Permission.code == code).first():
                perm = Permission(
                    code=code,
                    name=name,
                    resource=resource,
                    action=action,
                    description=description
                )
                db.add(perm)
        
        db.commit()
        print(f"✓ {len(permissions_data)} 个权限已创建")
        
        admin_role = db.query(Role).filter(Role.code == "admin").first()
        if not admin_role:
            admin_permissions = [p[0] for p in permissions_data]
            admin_role = Role(
                code="admin",
                name="管理员",
                description="系统管理员，拥有所有权限",
                level=100,
                is_system=True,
                permissions=admin_permissions
            )
            db.add(admin_role)
            print("✓ 管理员角色已创建")
        
        user_role = db.query(Role).filter(Role.code == "user").first()
        if not user_role:
            user_role = Role(
                code="user",
                name="普通用户",
                description="普通用户角色",
                level=1,
                is_system=False,
                permissions=["canViewSystemSettings", "canTriggerBuild"]
            )
            db.add(user_role)
            print("✓ 普通用户角色已创建")
        
        viewer_role = db.query(Role).filter(Role.code == "viewer").first()
        if not viewer_role:
            viewer_role = Role(
                code="viewer",
                name="访客",
                description="只读访客角色",
                level=0,
                is_system=False,
                permissions=["canViewSystemSettings"]
            )
            db.add(viewer_role)
            print("✓ 访客角色已创建")
        
        db.commit()
        print("\n✓ 数据库初始化完成！")
        print("\n默认账户：")
        print("  管理员: admin / admin123")
        print("  普通用户: user / user123")
        
    except Exception as e:
        print(f"✗ 初始化失败: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
