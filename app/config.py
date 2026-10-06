from functools import lru_cache
from pathlib import Path

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "CurrículoPro"
    secret_key: str = "dev-secret-change-me"
    # No Render, RENDER_EXTERNAL_URL é preenchida automaticamente com o endereço público.
    public_base_url: str = Field(
        "http://localhost:8000", validation_alias=AliasChoices("PUBLIC_BASE_URL", "RENDER_EXTERNAL_URL")
    )
    database_url: str = "sqlite:///./data/app.db"
    storage_dir: Path = Path("./data/files")

    anthropic_api_key: str = ""
    ai_model: str = "claude-opus-5-5"

    telegram_bot_token: str = ""

    platform_smtp_host: str = ""
    platform_smtp_port: int = 587
    platform_smtp_user: str = ""
    platform_smtp_password: str = ""
    platform_smtp_from: str = ""

    enable_scheduler: bool = True
    scheduler_interval_minutes: int = 5

    max_upload_mb: int = 10

    @property
    def ai_enabled(self) -> bool:
        return bool(self.anthropic_api_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()


# Planos de assinatura. Limites mensais; None = ilimitado.
PLANS = {
    "free": {
        "name": "Gratuito",
        "price_brl": 0,
        "sends_per_month": 10,
        "ai_generations_per_month": 5,
        "features": [
            "Perfil profissional completo",
            "10 envios por mês",
            "5 currículos personalizados com IA por mês",
            "Rastreamento de abertura e resposta",
        ],
    },
    "pro": {
        "name": "Profissional",
        "price_brl": 29.90,
        "sends_per_month": 200,
        "ai_generations_per_month": 100,
        "features": [
            "Tudo do Gratuito",
            "200 envios por mês",
            "100 currículos com IA por mês",
            "Envios agendados e follow-up automático",
            "Notificações por Telegram e Slack/Discord",
        ],
    },
    "premium": {
        "name": "Premium",
        "price_brl": 59.90,
        "sends_per_month": None,
        "ai_generations_per_month": None,
        "features": [
            "Tudo do Profissional",
            "Envios e gerações ilimitados",
            "Prioridade no suporte",
            "Acesso antecipado ao marketplace de vagas",
        ],
    },
}
