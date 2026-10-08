# ADR 0004: Use yt-dlp and ffmpeg for audio extraction

- Status: accepted
- Date: 2026-08-18

## Context

La transcripción depende de extraer audio desde una URL de Instagram Reel. El backend necesita una solución práctica y mantenida para descargar el mejor stream de audio disponible y convertirlo a un formato útil para el proveedor de STT.

El proyecto ya usa `yt-dlp` y un postprocesado con `ffmpeg` para generar `audio.mp3`.

## Decision

Usar `yt-dlp` para descargar el audio del Reel y `ffmpeg` como postprocesador para convertir el resultado a MP3 antes de enviarlo a Groq.

## Consequences

Positivas:

- aprovecha herramientas maduras y conocidas
- evita implementar lógica propia de extracción multimedia
- permite un flujo corto desde URL hasta audio transcribible

Negativas:

- depende de binarios instalados en el host
- puede romperse cuando cambian las plataformas origen
- añade una dependencia operativa fuera de `requirements.txt`

## Alternatives considered

- usar otras librerías o forks menos activos
- delegar la descarga en un servicio tercero
- restringir el producto a subida manual de archivos por parte del usuario
