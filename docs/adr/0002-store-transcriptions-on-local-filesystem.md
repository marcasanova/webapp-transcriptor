# ADR 0002: Store transcriptions on local filesystem

- Status: accepted
- Date: 2026-08-18

## Context

El MVP necesita persistir resultados de forma simple, barata y fácil de inspeccionar. No existe todavía una necesidad clara de multiusuario, búsqueda avanzada, metadatos ricos ni despliegue distribuido.

El producto, además, ha evolucionado hacia una pequeña biblioteca local gestionada por carpetas.

## Decision

Guardar las transcripciones como archivos `.txt` dentro de `backend/outputs/`, organizadas por carpetas elegidas por la persona usuaria.

El backend es responsable de validar nombres y resolver rutas de forma segura.

## Consequences

Positivas:

- reduce la complejidad inicial del MVP
- evita introducir una base de datos demasiado pronto
- permite inspeccionar, mover o respaldar archivos manualmente

Negativas:

- limita la escalabilidad y el soporte multiusuario
- complica despliegues con almacenamiento efímero
- dificulta búsquedas ricas y metadatos estructurados

## Alternatives considered

- usar una base de datos relacional desde el principio
- guardar resultados en almacenamiento cloud
- no persistir resultados y devolver solo el texto en la respuesta
