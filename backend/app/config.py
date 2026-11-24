from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    fred_api_key: str | None = None
    finnhub_api_key: str | None = None
    anthropic_api_key: str | None = None
    cors_origins: str = "http://localhost:3000"


settings = Settings()
