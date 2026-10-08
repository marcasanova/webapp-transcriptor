# API

## Base URL

En desarrollo local, la API está disponible en:

```text
http://localhost:8000
```

## Convenciones

- respuestas en JSON salvo `204 No Content`
- errores expresados mediante `detail`
- el prefijo común de negocio es `/api`

## Endpoints

### `GET /health`

Comprueba si el backend está operativo.

#### Respuesta `200`

```json
{
  "status": "ok"
}
```

### `POST /api/transcribe`

Transcribe un Reel de Instagram y guarda el resultado en una carpeta existente.

#### Request body

```json
{
  "url": "https://www.instagram.com/reel/ABC123/",
  "folder": "ideas"
}
```

#### Respuesta `200`

```json
{
  "text": "Texto transcrito...",
  "folder": "ideas",
  "filename": "reelscribe_ABC123_2026-08-18.txt"
}
```

#### Posibles errores

- `400`: URL inválida, carpeta inválida o carpeta inexistente
- `502`: no se pudo generar el MP3
- `500`: error inesperado de transcripción

### `GET /api/folders`

Lista las carpetas disponibles en `backend/outputs/`.

#### Respuesta `200`

```json
[
  {
    "name": "ideas",
    "file_count": 4
  }
]
```

### `POST /api/folders`

Crea una carpeta nueva.

#### Request body

```json
{
  "name": "ideas"
}
```

#### Respuesta `201`

```json
{
  "name": "ideas",
  "file_count": 0
}
```

### `PATCH /api/folders/{name}`

Renombra una carpeta existente.

#### Request body

```json
{
  "new_name": "ideas-curadas"
}
```

#### Respuesta `200`

```json
{
  "name": "ideas-curadas",
  "file_count": 4
}
```

### `DELETE /api/folders/{name}`

Elimina una carpeta y todos sus `.txt`.

#### Respuesta `204`

Sin contenido.

### `GET /api/folders/{name}/files`

Lista los archivos de una carpeta.

#### Respuesta `200`

```json
[
  {
    "filename": "reelscribe_ABC123_2026-08-18.txt",
    "size": 1240,
    "modified_at": 1787040610.0
  }
]
```

### `GET /api/folders/{name}/files/{filename}`

Lee una transcripción concreta.

#### Respuesta `200`

```json
{
  "folder": "ideas",
  "filename": "reelscribe_ABC123_2026-08-18.txt",
  "text": "Texto transcrito..."
}
```

### `DELETE /api/folders/{name}/files/{filename}`

Elimina un archivo `.txt`.

#### Respuesta `204`

Sin contenido.

## Notas de diseño

- la carpeta debe existir antes de invocar `POST /api/transcribe`
- la persistencia es local, no remota
- no existe autenticación
- el contrato actual está optimizado para una herramienta de uso local

## Referencia viva

Además de este documento, FastAPI expone documentación interactiva en:

```text
http://localhost:8000/docs
```
