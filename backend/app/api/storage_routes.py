from fastapi import APIRouter, HTTPException

from app.schemas.storage import (
    CreateFolderRequest,
    FileContent,
    FileInfo,
    FolderInfo,
    RenameFolderRequest,
)
from app.services import storage
from app.services.storage import StorageError

router = APIRouter(prefix="/api")


def _http_error(exc: StorageError, status_code: int = 400) -> HTTPException:
    return HTTPException(status_code=status_code, detail=str(exc))


@router.get("/folders", response_model=list[FolderInfo])
def get_folders():
    return storage.list_folders()


@router.post("/folders", response_model=FolderInfo, status_code=201)
def post_folder(payload: CreateFolderRequest):
    try:
        return storage.create_folder(payload.name)
    except StorageError as e:
        raise _http_error(e) from e


@router.patch("/folders/{name}", response_model=FolderInfo)
def patch_folder(name: str, payload: RenameFolderRequest):
    try:
        return storage.rename_folder(name, payload.new_name)
    except StorageError as e:
        code = 404 if "no existe" in str(e) else 400
        raise _http_error(e, code) from e


@router.delete("/folders/{name}", status_code=204)
def remove_folder(name: str):
    try:
        storage.delete_folder(name)
    except StorageError as e:
        code = 404 if "no existe" in str(e) else 400
        raise _http_error(e, code) from e


@router.get("/folders/{name}/files", response_model=list[FileInfo])
def get_files(name: str):
    try:
        return storage.list_files(name)
    except StorageError as e:
        code = 404 if "no existe" in str(e) else 400
        raise _http_error(e, code) from e


@router.get("/folders/{name}/files/{filename}", response_model=FileContent)
def get_file(name: str, filename: str):
    try:
        return storage.read_file(name, filename)
    except StorageError as e:
        code = 404 if "no existe" in str(e) else 400
        raise _http_error(e, code) from e


@router.delete("/folders/{name}/files/{filename}", status_code=204)
def remove_file(name: str, filename: str):
    try:
        storage.delete_file(name, filename)
    except StorageError as e:
        code = 404 if "no existe" in str(e) else 400
        raise _http_error(e, code) from e
