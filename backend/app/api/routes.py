from urllib.parse import urlparse

from fastapi import APIRouter, HTTPException
from app.schemas.transcription import TranscribeRequest, TranscribeResponse
from app.services.transcription import transcribe_instagram_url
from app.services.storage import StorageError, save_transcript

router = APIRouter(prefix="/api")

ALLOWED_HOSTS = ("instagram.com", "www.instagram.com", "instagr.am")


def _is_instagram_url(url: str) -> bool:
    host = (urlparse(url).hostname or "").lower()
    return host in ALLOWED_HOSTS or host.endswith(".instagram.com")


@router.post("/transcribe", response_model=TranscribeResponse)
def transcribe(payload: TranscribeRequest):
    url = str(payload.url)
    if not _is_instagram_url(url):
        raise HTTPException(
            status_code=400,
            detail="La URL debe ser de un Reel de Instagram",
        )

    try:
        text = transcribe_instagram_url(url)
        saved = save_transcript(payload.folder, url, text)
        return TranscribeResponse(
            text=text,
            folder=saved["folder"],
            filename=saved["filename"],
        )
    except StorageError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except FileNotFoundError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="No se pudo transcribir el audio",
        ) from None
