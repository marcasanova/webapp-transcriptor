# ADR 0001: Separate frontend and backend apps

- Status: accepted
- Date: 2026-08-18

## Context

El producto combina una interfaz web moderna con un backend Python que necesita integrarse con herramientas y librerías orientadas a procesamiento multimedia e IA. El frontend requiere una experiencia interactiva y el backend depende de `yt-dlp`, `ffmpeg` y Groq.

También interesa mantener un acoplamiento bajo entre la UI y la lógica de procesamiento para poder evolucionar cada capa con independencia.

## Decision

Separar la aplicación en dos proyectos dentro del mismo repositorio:

- `frontend/` con Next.js para la interfaz
- `backend/` con FastAPI para la API y la orquestación de transcripción

La comunicación entre ambos se realiza por HTTP usando una URL de backend configurable mediante `NEXT_PUBLIC_API_URL`.

## Consequences

Positivas:

- permite usar el stack más adecuado para cada capa
- simplifica la integración del backend con herramientas Python
- facilita cambios independientes en UI y API

Negativas:

- añade configuración cruzada entre frontend y backend
- obliga a gestionar CORS
- incrementa el coste de arranque local frente a una app monolítica

## Alternatives considered

- construir toda la solución dentro del servidor de Next.js
- crear una aplicación monolítica renderizada por Python
- exponer la lógica solo como script local sin interfaz web
