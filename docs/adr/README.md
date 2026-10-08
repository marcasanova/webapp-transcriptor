# ADRs

## Qué es un ADR

Un Architecture Decision Record documenta una decisión arquitectónica relevante, su contexto y sus consecuencias. En este proyecto usamos ADRs como historial vivo de decisiones importantes.

## Convención adoptada

La convención se inspira en el formato popularizado por Michael Nygard y toma algunas buenas prácticas operativas de MADR, manteniendo una plantilla ligera para no añadir fricción al proyecto.

Cada ADR debe:

- vivir en `docs/adr/`
- describir una sola decisión
- estar versionado en Git
- tener numeración estable
- usar nombre en kebab-case
- dejar explícitos contexto, decisión y consecuencias

## Estructura de nombres

Formato recomendado:

```text
0001-short-decision-name.md
```

Ejemplos:

- `0001-separate-frontend-and-backend-apps.md`
- `0002-store-transcriptions-on-local-filesystem.md`

## Estados

Usa uno de estos estados:

- `proposed`: decisión en discusión
- `accepted`: decisión adoptada y vigente
- `superseded`: reemplazada por otra ADR
- `deprecated`: aún existe, pero ya no se recomienda

Si una decisión queda reemplazada, el ADR anterior debe enlazar al nuevo.

## Cuándo crear un ADR

Crea un ADR cuando una decisión afecte a alguno de estos ejes:

- arquitectura del sistema
- persistencia o modelo de datos
- dependencias externas críticas
- integración con proveedores
- rendimiento, escalabilidad o despliegue
- seguridad relevante
- experiencia de desarrollo con impacto estructural

## Plantilla

Usa como punto de partida [`_template.md`](_template.md).

## Índice actual

- [`0001-separate-frontend-and-backend-apps.md`](0001-separate-frontend-and-backend-apps.md)
- [`0002-store-transcriptions-on-local-filesystem.md`](0002-store-transcriptions-on-local-filesystem.md)
- [`0003-use-groq-whisper-for-transcription.md`](0003-use-groq-whisper-for-transcription.md)
- [`0004-use-yt-dlp-and-ffmpeg-for-audio-extraction.md`](0004-use-yt-dlp-and-ffmpeg-for-audio-extraction.md)
- [`0005-process-transcriptions-synchronously-in-request.md`](0005-process-transcriptions-synchronously-in-request.md)

## Referencias

- [Architectural Decision Records](https://adr.github.io/)
- [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- [MADR](https://adr.github.io/madr/)
