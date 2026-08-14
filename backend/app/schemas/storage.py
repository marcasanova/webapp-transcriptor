from pydantic import BaseModel, Field


class FolderInfo(BaseModel):
    name: str
    file_count: int = 0


class CreateFolderRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=64)


class RenameFolderRequest(BaseModel):
    new_name: str = Field(..., min_length=1, max_length=64)


class FileInfo(BaseModel):
    filename: str
    size: int
    modified_at: float


class FileContent(BaseModel):
    folder: str
    filename: str
    text: str
