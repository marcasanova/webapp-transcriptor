from pathlib import Path
import tempfile
import yt_dlp


def download_audio_mp3(url: str) -> Path:
    """Descarga solo audio a un .mp3 temporal y devuelve su Path."""
    tmp_dir = Path(tempfile.mkdtemp(prefix="reel_"))
    outtmpl = str(tmp_dir / "audio.%(ext)s")

    ydl_opts = {
        "format": "bestaudio/best",
        "outtmpl": outtmpl,
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "mp3",
        }],
        "quiet": True,
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    mp3_path = tmp_dir / "audio.mp3"
    if not mp3_path.exists():
        raise FileNotFoundError("No se generó el MP3")
    return mp3_path


def cleanup_file(path: Path) -> None:
    """Elimina el MP3 y, si puede, el directorio temporal."""
    try:
        if path.exists():
            path.unlink()
        parent = path.parent
        if parent.exists() and parent.name.startswith("reel_"):
            parent.rmdir()
    except OSError:
        pass
