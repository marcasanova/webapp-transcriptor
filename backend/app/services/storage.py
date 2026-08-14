from __future__ import annotations

import re
import shutil
from datetime import date
from pathlib import Path

from app.core.config import settings

FOLDER_NAME_RE = re.compile(r"^[a-zA-Z0-9_-]{1,64}$")
FILENAME_RE = re.compile(r"^[a-zA-Z0-9._-]{1,200}\.txt$")
SHORTCODE_RE = re.compile(
    r"(?:instagram\.com|instagr\.am)/(?:reel|p|tv)/([^/?#]+)",
    re.IGNORECASE,
)


class StorageError(ValueError):
    """Error de validación o estado del almacenamiento local."""


def ensure_outputs_ready() -> None:
    settings.outputs_dir.mkdir(parents=True, exist_ok=True)


def validate_folder_name(name: str) -> str:
    cleaned = name.strip()
    if not FOLDER_NAME_RE.fullmatch(cleaned):
        raise StorageError(
            "Nombre de carpeta inválido. Usa letras, números, _ o - (máx. 64)."
        )
    if cleaned in {".", ".."}:
        raise StorageError("Nombre de carpeta inválido.")
    return cleaned


def validate_filename(filename: str) -> str:
    cleaned = filename.strip()
    if not FILENAME_RE.fullmatch(cleaned):
        raise StorageError("Nombre de archivo inválido.")
    if ".." in cleaned or "/" in cleaned or "\\" in cleaned:
        raise StorageError("Nombre de archivo inválido.")
    return cleaned


def _resolve_folder(name: str) -> Path:
    safe = validate_folder_name(name)
    root = settings.outputs_dir.resolve()
    folder = (root / safe).resolve()
    if not str(folder).startswith(str(root)):
        raise StorageError("Ruta de carpeta no permitida.")
    return folder


def _resolve_file(folder: str, filename: str) -> Path:
    folder_path = _resolve_folder(folder)
    safe_name = validate_filename(filename)
    file_path = (folder_path / safe_name).resolve()
    if not str(file_path).startswith(str(folder_path.resolve())):
        raise StorageError("Ruta de archivo no permitida.")
    return file_path


def list_folders() -> list[dict]:
    ensure_outputs_ready()
    root = settings.outputs_dir
    folders: list[dict] = []
    for path in sorted(root.iterdir(), key=lambda p: p.name.lower()):
        if not path.is_dir() or path.name.startswith("."):
            continue
        try:
            validate_folder_name(path.name)
        except StorageError:
            continue
        txt_count = sum(1 for f in path.glob("*.txt") if f.is_file())
        folders.append({"name": path.name, "file_count": txt_count})
    return folders


def create_folder(name: str) -> dict:
    ensure_outputs_ready()
    folder = _resolve_folder(name)
    if folder.exists():
        raise StorageError(f"La carpeta '{name}' ya existe.")
    folder.mkdir(parents=False, exist_ok=False)
    return {"name": folder.name, "file_count": 0}


def rename_folder(name: str, new_name: str) -> dict:
    ensure_outputs_ready()
    source = _resolve_folder(name)
    if not source.exists() or not source.is_dir():
        raise StorageError(f"La carpeta '{name}' no existe.")

    target = _resolve_folder(new_name)
    if target.exists():
        raise StorageError(f"La carpeta '{new_name}' ya existe.")

    source.rename(target)
    txt_count = sum(1 for f in target.glob("*.txt") if f.is_file())
    return {"name": target.name, "file_count": txt_count}


def delete_folder(name: str) -> None:
    ensure_outputs_ready()
    folder = _resolve_folder(name)
    if not folder.exists() or not folder.is_dir():
        raise StorageError(f"La carpeta '{name}' no existe.")
    shutil.rmtree(folder)


def list_files(folder: str) -> list[dict]:
    ensure_outputs_ready()
    folder_path = _resolve_folder(folder)
    if not folder_path.exists() or not folder_path.is_dir():
        raise StorageError(f"La carpeta '{folder}' no existe.")

    files: list[dict] = []
    for path in sorted(folder_path.glob("*.txt"), key=lambda p: p.name.lower()):
        if not path.is_file():
            continue
        stat = path.stat()
        files.append(
            {
                "filename": path.name,
                "size": stat.st_size,
                "modified_at": stat.st_mtime,
            }
        )
    return files


def read_file(folder: str, filename: str) -> dict:
    ensure_outputs_ready()
    file_path = _resolve_file(folder, filename)
    if not file_path.exists() or not file_path.is_file():
        raise StorageError("El archivo no existe.")
    text = file_path.read_text(encoding="utf-8")
    return {"folder": folder, "filename": filename, "text": text}


def delete_file(folder: str, filename: str) -> None:
    ensure_outputs_ready()
    file_path = _resolve_file(folder, filename)
    if not file_path.exists() or not file_path.is_file():
        raise StorageError("El archivo no existe.")
    file_path.unlink()


def extract_shortcode(url: str) -> str:
    match = SHORTCODE_RE.search(url)
    if match:
        return match.group(1)
    return "reel"


def build_transcript_filename(url: str, folder: str, when: date | None = None) -> str:
    shortcode = extract_shortcode(url)
    day = (when or date.today()).isoformat()
    base = f"reelscribe_{shortcode}_{day}.txt"
    folder_path = _resolve_folder(folder)
    if not (folder_path / base).exists():
        return base

    index = 2
    while True:
        candidate = f"reelscribe_{shortcode}_{day}-{index}.txt"
        if not (folder_path / candidate).exists():
            return candidate
        index += 1


def save_transcript(folder: str, url: str, text: str) -> dict:
    ensure_outputs_ready()
    cleaned = folder.strip()
    if not cleaned:
        raise StorageError("Crea o selecciona una carpeta antes de transcribir.")

    folder_path = _resolve_folder(cleaned)
    if not folder_path.exists() or not folder_path.is_dir():
        raise StorageError(
            f"La carpeta '{cleaned}' no existe. Crea o selecciona una carpeta."
        )

    filename = build_transcript_filename(url, cleaned)
    file_path = _resolve_file(cleaned, filename)
    file_path.write_text(text, encoding="utf-8")
    return {"folder": cleaned, "filename": filename}
