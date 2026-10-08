# ReelScribe

Herramienta web para transcribir audio de Instagram Reels y guardar cada resultado como texto dentro de una biblioteca local organizada por carpetas.

## Estado del proyecto

`webapp-transcriptor` está en fase MVP y actualmente funciona en entorno local. La aplicación permite:

- pegar la URL de un Reel público de Instagram
- extraer su audio con `yt-dlp` y `ffmpeg`
- transcribirlo con Groq (`whisper-large-v3-turbo`)
- guardar la transcripción como `.txt` en `backend/outputs/`
- organizar las transcripciones por carpetas desde la interfaz

## Stack real

### Frontend

- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4

### Backend

- FastAPI
- Uvicorn
- Pydantic 2
- Groq SDK
- `yt-dlp`

### Dependencias del sistema

- Python 3.14+
- Node.js 20+
- `ffmpeg`

## Estructura del repositorio

```text
webapp-transcriptor/
├── backend/
│   ├── app/
│   ├── outputs/
│   ├── .env.example
│   └── requirements.txt
├── docs/
│   ├── adr/
│   ├── api.md
│   ├── architecture.md
│   ├── development.md
│   ├── overview.md
│   └── roadmap.md
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── package.json
└── PRD.md
```

## Cómo funciona

1. El frontend recoge la URL del Reel y la carpeta destino.
2. Envía un `POST /api/transcribe` al backend.
3. El backend valida la URL y descarga el audio temporalmente.
4. El audio se transcribe con Groq.
5. El texto se guarda en `backend/outputs/<carpeta>/`.
6. La interfaz refresca la biblioteca y muestra la transcripción.

## Requisitos previos

### 1. Instalar `ffmpeg`

En macOS con Homebrew:

```bash
brew install ffmpeg
```

Comprueba que está disponible:

```bash
ffmpeg -version
```

### 2. Configurar la clave de Groq

El backend necesita `GROQ_API_KEY`.

## Configuración del backend

1. Entra en `backend/`.
2. Crea un archivo `.env` a partir de `.env.example`.
3. Completa la variable `GROQ_API_KEY`.

Ejemplo:

```env
GROQ_API_KEY=tu_clave
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Instalar dependencias

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Arrancar el backend

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload
```

Backend disponible en `http://localhost:8000`.

Endpoints útiles:

- `GET /health`
- `POST /api/transcribe`
- `GET /api/folders`

Documentación automática de FastAPI:

- `http://localhost:8000/docs`

## Configuración del frontend

El frontend usa `NEXT_PUBLIC_API_URL` para hablar con el backend.

Archivo esperado:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Instalar dependencias

```bash
cd frontend
npm install
```

### Arrancar el frontend

```bash
cd frontend
npm run dev
```

Frontend disponible en `http://localhost:3000`.

## Flujo de uso

1. Crea una carpeta en la biblioteca.
2. Pega la URL de un Reel público.
3. Pulsa `Transcribir Reel`.
4. Revisa el texto generado.
5. Abre, filtra o elimina archivos desde la biblioteca local.

## Limitaciones actuales del MVP

- pensado para uso local y un único usuario
- sin autenticación
- sin base de datos
- sin cola de trabajos ni procesamiento en background
- dependiente de cambios externos en Instagram, `yt-dlp` y Groq
- requiere `ffmpeg` instalado en la máquina
- solo soporta transcripciones persistidas en disco local

## Documentación adicional

- [`docs/overview.md`](docs/overview.md): resumen funcional y alcance del MVP
- [`docs/architecture.md`](docs/architecture.md): arquitectura real y flujo técnico
- [`docs/development.md`](docs/development.md): guía de desarrollo local y troubleshooting
- [`docs/api.md`](docs/api.md): endpoints y contratos de API
- [`docs/roadmap.md`](docs/roadmap.md): líneas de evolución del producto
- [`docs/adr/README.md`](docs/adr/README.md): índice de decisiones arquitectónicas

## Diferencias entre PRD y MVP actual

El PRD define la intención inicial del producto, pero la implementación actual ya incluye capacidades adicionales:

- biblioteca local de transcripciones
- gestión de carpetas
- apertura y borrado de archivos guardados

También hay algunos matices respecto al PRD:

- la persistencia principal hoy ocurre en servidor local, no como descarga directa del navegador
- el procesamiento se realiza dentro de la request HTTP
- no hay un pipeline explícito de separación de voz más allá del modelo de transcripción

## Próximos pasos naturales

- añadir jobs asíncronos para transcripciones largas
- evaluar almacenamiento persistente distinto al filesystem
- incorporar tests backend y frontend
- preparar un despliegue reproducible
