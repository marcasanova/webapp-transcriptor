# Roadmap

## Objetivo de este documento

Recoger líneas probables de evolución del proyecto sin mezclar intención de producto, deuda técnica y decisiones ya cerradas.

## Prioridades cercanas

### 1. Robustecer el flujo de transcripción

- mover transcripciones largas a procesamiento asíncrono
- mejorar manejo de errores de `yt-dlp`, `ffmpeg` y Groq
- añadir feedback más granular en UI

### 2. Mejorar persistencia y biblioteca

- almacenar metadatos adicionales por transcripción
- evaluar base de datos para índices, búsqueda y organización
- permitir etiquetado, notas o estados por archivo

### 3. Añadir calidad y mantenibilidad

- introducir tests backend
- introducir tests frontend
- documentar casos manuales de regresión
- añadir validaciones y observabilidad

### 4. Preparar evolución de producto

- soporte para otras fuentes además de Instagram
- exportación mejorada de resultados
- historial más rico y filtros avanzados
- experiencia más orientada a investigación o curación de contenido

## Deuda técnica visible

- procesamiento síncrono dentro de una request HTTP
- dependencia fuerte de binarios del host
- ausencia de base de datos
- ausencia de autenticación
- ausencia de pruebas automatizadas
- diferencias entre PRD e implementación real

## Cambios que merecen ADR en el futuro

Conviene abrir un ADR antes de implementar cambios como:

- migrar de filesystem a base de datos
- introducir jobs asíncronos o workers
- soportar despliegue cloud
- cambiar proveedor o modelo de transcripción
- ampliar la app a multiusuario
- mover parte del backend al servidor de Next.js
