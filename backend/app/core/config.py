from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # ─── 运行环境 ───
    ENV: str = "development"

    # ─── 数据库 ───
    DATABASE_URL: str = "sqlite:///./cicd.db"

    # ─── Redis（可选） ───
    REDIS_URL: str = "redis://localhost:6379/0"

    # ─── JWT ───
    SECRET_KEY: str = "change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ─── CORS ───
    CORS_ORIGINS: str = "http://localhost:8000"

    # ─── 日志 ───
    LOG_LEVEL: str = "INFO"

    model_config = {
        "env_file": ".env",
        "extra": "ignore",
        "case_sensitive": False,
    }

    @property
    def is_production(self) -> bool:
        return self.ENV == "production"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
