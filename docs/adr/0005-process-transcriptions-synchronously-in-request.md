# ADR 0005: Process transcriptions synchronously in request

- Status: accepted
- Date: 2026-08-18

## Context

El MVP busca simplicidad operativa. El flujo actual descarga audio, lo transcribe y guarda el resultado dentro de la misma petición `POST /api/transcribe`.

Todavía no existe una necesidad probada de colas, polling, workers o seguimiento de tareas.

## Decision

Mantener el procesamiento de transcripción dentro de la misma request HTTP durante la etapa MVP.

## Consequences

Positivas:

- reduce complejidad de arquitectura
- simplifica la implementación y la experiencia del frontend
- evita introducir infraestructura adicional antes de tiempo

Negativas:

- aumenta la latencia de la petición
- puede provocar timeouts con audios largos o incidencias externas
- dificulta la escalabilidad y el control fino del estado de ejecución

## Alternatives considered

- usar una cola de trabajos con polling
- introducir procesamiento en background y notificación posterior
- separar descarga y transcripción en dos etapas persistidas
