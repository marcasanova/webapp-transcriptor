# Architecture

## Resumen

La arquitectura actual está dividida en dos aplicaciones:

- `frontend/`: interfaz web en Next.js
- `backend/`: API REST en FastAPI

El frontend no sirve la lógica de transcripción. Toda la orquestación del procesamiento vive en el backend.

## Componentes

### Frontend

Responsabilidades:

- capturar la URL del Reel
- gestionar el estado de carga, éxito y error
- administrar carpetas y archivos de la biblioteca
- consultar la API del backend mediante `NEXT_PUBLIC_API_URL`
- recordar la carpeta seleccionada en `localStorage`

Puntos clave:

- `frontend/app/page.tsx`
- `frontend/lib/api.ts`
- `frontend/components/TranscribeForm.tsx`
- `frontend/components/FolderManager.tsx`
- `frontend/components/FileList.tsx`
- `frontend/components/TranscriptionResults.tsx`

### Backend

Responsabilidades:

- validar peticiones
- exponer endpoints HTTP para transcripción y biblioteca
- descargar el audio del Reel
- llamar a Groq para transcribir
- guardar y leer transcripciones en disco local

Puntos clave:

- `backend/app/main.py`
- `backend/app/api/routes.py`
- `backend/app/api/storage_routes.py`
- `backend/app/services/audio.py`
- `backend/app/services/transcription.py`
- `backend/app/services/storage.py`
- `backend/app/core/config.py`

## Flujo técnico

```mermaid
flowchart TD
    user[Usuario] --> frontend[NextJsFrontend]
    frontend -->|"POST /api/transcribe"| backend[FastAPIBackend]
    backend --> validate[ValidarUrlYCarpeta]
    validate --> audio[DescargarAudioConYtDlp]
    audio --> ffmpeg[ConvertirAMP3ConFFmpeg]
    ffmpeg --> groq[TranscribirConGroqWhisper]
    groq --> storage[GuardarTxtEnOutputs]
    storage --> backend
    backend --> frontend
    frontend --> library[BibliotecaLocal]
```

## Persistencia

La persistencia se basa en filesystem local dentro de `backend/outputs/`.

Características del enfoque actual:

- cada carpeta representa una colección de transcripciones
- cada transcripción se guarda como archivo `.txt`
- no hay metadatos persistidos fuera del nombre, tamaño y fecha del archivo
- la aplicación usa validación estricta para nombres de carpeta y archivo

Ventajas:

- implementación simple
- cero dependencia de base de datos
- fácil de inspeccionar manualmente

Costes:

- no escala bien a múltiples usuarios
- complica despliegues efímeros
- no ofrece búsquedas ricas, versionado ni metadatos estructurados

## Dependencias externas

### Groq

Se usa para la transcripción de audio a texto. La dependencia está acoplada al modelo `whisper-large-v3-turbo`.

### yt-dlp

Se usa para obtener el mejor stream de audio disponible desde la URL del Reel.

### ffmpeg

Se usa como postprocesador para convertir el audio descargado a MP3. Debe estar instalado en la máquina que ejecuta el backend.

## Seguridad y validación

El backend ya incorpora medidas importantes para el almacenamiento local:

- validación de nombres de carpeta con regex
- validación de nombres de archivo `.txt`
- resolución segura de rutas
- protección frente a path traversal

Estas garantías residen principalmente en `backend/app/services/storage.py`.

## Diferencias entre diseño inicial y estado real

El PRD describe un pipeline efímero orientado a devolver texto y descargarlo desde cliente. La implementación actual evolucionó hacia una herramienta con biblioteca persistente en servidor local.

Eso implica que la documentación futura debe distinguir entre:

- intención de producto original
- comportamiento ya implementado
- evolución prevista del MVP hacia una arquitectura más robusta

## Puntos de evolución previsibles

- mover el procesamiento a jobs asíncronos
- introducir una base de datos para índices y metadatos
- soportar almacenamiento remoto
- separar dominio de biblioteca del flujo de transcripción
- añadir observabilidad, tests y control de errores más granular
