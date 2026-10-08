# Development

## Objetivo

Esta guía describe cómo arrancar el proyecto en local, qué dependencias necesita y qué problemas son más probables durante el desarrollo.

## Requisitos

- Python 3.14+
- Node.js 20+
- `ffmpeg`
- clave válida de Groq

## Backend

### 1. Crear entorno virtual

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Configurar variables de entorno

Crea `backend/.env` a partir de `backend/.env.example`.

Variables usadas hoy:

- `GROQ_API_KEY`
- `CORS_ORIGINS`

Ejemplo:

```env
GROQ_API_KEY=tu_clave
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 4. Iniciar servidor

```bash
uvicorn app.main:app --reload
```

## Frontend

### 1. Instalar dependencias

```bash
cd frontend
npm install
```

### 2. Configurar entorno

El frontend usa `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Iniciar servidor

```bash
npm run dev
```

## URLs locales

- frontend: `http://localhost:3000`
- backend: `http://localhost:8000`
- docs FastAPI: `http://localhost:8000/docs`

## Flujo recomendado de desarrollo

1. Arranca el backend.
2. Arranca el frontend.
3. Comprueba `GET /health`.
4. Crea una carpeta en la UI.
5. Prueba una transcripción con un Reel público.
6. Verifica que aparezca un `.txt` en `backend/outputs/`.

## Troubleshooting

### `Falta NEXT_PUBLIC_API_URL en la configuración`

Revisa `frontend/.env.local` y confirma que Next.js se ha reiniciado tras el cambio.

### `No se pudo conectar con el servidor. ¿Está el backend en marcha?`

- confirma que Uvicorn está levantado
- revisa que el puerto sea `8000`
- comprueba que `NEXT_PUBLIC_API_URL` apunta al backend correcto

### `No se generó el MP3`

Suele indicar un problema con `yt-dlp`, con `ffmpeg` o con la URL fuente.

Comprueba:

- que `ffmpeg` está instalado
- que la URL del Reel es pública
- que `yt-dlp` no necesita actualización

### Errores de Groq

Comprueba:

- que `GROQ_API_KEY` existe en `backend/.env`
- que la clave es válida
- que la cuenta o cuota del proveedor no está limitada

### CORS

Si el navegador bloquea la petición:

- revisa `CORS_ORIGINS` en el backend
- asegúrate de incluir `http://localhost:3000`

## Notas de mantenimiento

- `backend/outputs/` es parte del comportamiento del MVP, pero no debe versionarse
- la aplicación asume un entorno local y una sola persona usuaria
- la ausencia de tests hace recomendable validar manualmente el flujo completo tras cambios importantes
