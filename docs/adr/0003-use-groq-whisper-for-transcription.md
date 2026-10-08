# ADR 0003: Use Groq Whisper for transcription

- Status: accepted
- Date: 2026-08-18

## Context

La aplicación necesita convertir audio a texto con buena velocidad y una integración sencilla desde Python. El MVP prioriza rapidez de entrega, baja complejidad operativa y tiempos de respuesta razonables en local.

El PRD ya planteaba Groq como proveedor y el código actual depende del modelo `whisper-large-v3-turbo`.

## Decision

Delegar la transcripción en Groq usando el modelo `whisper-large-v3-turbo` a través del SDK oficial de Python.

## Consequences

Positivas:

- reduce coste operativo frente a ejecutar inferencia local
- simplifica el backend al no gestionar modelos ni GPU
- mantiene una calidad de transcripción adecuada para el MVP

Negativas:

- introduce dependencia externa de red, cuota y proveedor
- acopla parte del comportamiento a un modelo concreto
- obliga a gestionar secretos (`GROQ_API_KEY`)

## Alternatives considered

- usar OpenAI Whisper API
- ejecutar un modelo local como Faster-Whisper
- posponer la persistencia y usar solo una transcripción manual externa
