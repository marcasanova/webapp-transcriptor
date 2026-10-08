# Overview

## Propósito

`webapp-transcriptor` es una herramienta local para convertir el audio de Instagram Reels en texto y conservar cada transcripción dentro de una biblioteca de archivos organizada por carpetas.

## Qué resuelve

El MVP simplifica un flujo manual que normalmente requiere:

- abrir un Reel
- extraer el audio por separado
- pasarlo por una herramienta de voz a texto
- guardar el resultado de forma ordenada

La aplicación unifica ese proceso en una sola interfaz web.

## Qué hace hoy el MVP

- acepta URLs de Reels públicos de Instagram
- valida el dominio antes de procesar
- descarga el audio temporalmente con `yt-dlp`
- convierte el audio a `.mp3` usando `ffmpeg`
- transcribe el audio con Groq y el modelo `whisper-large-v3-turbo`
- guarda la transcripción en `backend/outputs/`
- permite crear, renombrar y borrar carpetas
- permite listar, abrir, filtrar y borrar archivos `.txt`

## Alcance actual

El producto actual está pensado como herramienta local de productividad, no como plataforma multiusuario. La persistencia se hace sobre filesystem y no existe una base de datos ni una cola de trabajos.

## Actores principales

- usuario local que gestiona su propia biblioteca de transcripciones
- backend FastAPI que orquesta descarga, transcripción y almacenamiento
- frontend Next.js que actúa como interfaz operativa
- servicios y binarios externos: Groq, `yt-dlp` y `ffmpeg`

## Flujo principal

1. El usuario selecciona o crea una carpeta.
2. Introduce la URL de un Reel.
3. El frontend llama al backend.
4. El backend descarga y transcribe el audio.
5. El texto se guarda como `.txt`.
6. La UI muestra el resultado y actualiza la biblioteca.

## Estado del producto

El MVP es funcional y ya contiene decisiones arquitectónicas importantes que deben mantenerse visibles a medida que el proyecto evolucione:

- frontend y backend desacoplados
- almacenamiento local en disco
- transcripción delegada en Groq
- extracción multimedia basada en `yt-dlp` y `ffmpeg`
- procesamiento síncrono durante la request

## Qué no cubre todavía

- autenticación y cuentas
- trabajo en equipo o multiusuario
- despliegue cloud documentado
- jobs asíncronos
- observabilidad
- tests automáticos
- almacenamiento remoto o base de datos
