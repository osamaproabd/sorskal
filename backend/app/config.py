from functools import lru_cache
from pydantic import BaseSettings, Field


class Settings(BaseSettings):
    database_url: str = Field(
        default="sqlite:///./subscription.db",
        description="SQLAlchemy database URL",
    )
    jwt_secret_key: str = Field(default="change-me", description="Secret key for JWT tokens")
    jwt_algorithm: str = Field(default="HS256")
    access_token_expire_minutes: int = Field(default=60 * 24)
    reminder_thresholds: tuple[int, ...] = Field(default=(7, 3, 1))
    reminder_interval_minutes: int = Field(default=30)

    class Config:
        env_prefix = "SUBSCRIPTION_"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
