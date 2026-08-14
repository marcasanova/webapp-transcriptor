from pathlib import Path
from dotenv import load_dotenv
import os

BACKEND_ROOT = Path(__file__).resolve().parents[2]
ENV_PATH = BACKEND_ROOT / ".env"
load_dotenv(ENV_PATH)


class Settings:
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ]
    outputs_dir: Path = BACKEND_ROOT / "outputs"


settings = Settings()
