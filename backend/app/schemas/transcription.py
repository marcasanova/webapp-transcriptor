from pydantic import BaseModel, HttpUrl, Field


class TranscribeRequest(BaseModel):
    url: HttpUrl = Field(..., description="URL del Reel de Instagram")
    folder: str = Field(..., min_length=1, description="Carpeta destino bajo outputs/")


class TranscribeResponse(BaseModel):
    text: str = Field(..., description="Transcripción del audio")
    folder: str = Field(..., description="Carpeta donde se guardó el TXT")
    filename: str = Field(..., description="Nombre del archivo guardado")
