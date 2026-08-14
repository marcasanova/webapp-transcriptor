from pathlib import Path
from groq import Groq
from app.core.config import settings
from app.services.audio import download_audio_mp3, cleanup_file


def transcribe_mp3(mp3_path: Path) -> str:
    client = Groq(api_key=settings.groq_api_key)

    with mp3_path.open("rb") as audio_file:
        result = client.audio.transcriptions.create(
            file=audio_file,
            model="whisper-large-v3-turbo",
        )

    return result.text.strip()


def transcribe_instagram_url(url: str) -> str:
    mp3_path = download_audio_mp3(url)
    try:
        return transcribe_mp3(mp3_path)
    finally:
        cleanup_file(mp3_path)
