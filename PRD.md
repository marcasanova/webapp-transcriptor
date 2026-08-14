# Documento de Requisitos de Producto (PRD) - MVP Transcriptor de Instagram Reels

## 1. Visión General del Proyecto

### 1.1. Objetivo Principal

Desarrollar una herramienta software en fase MVP (Producto Mínimo Viable) que reciba como entrada la URL de un Reel de Instagram, procese de forma automática la pista sonora del vídeo y genere un archivo de texto plano (`.txt`) descargable con la transcripción íntegra de los diálogos.

### 1.2. Requisito Clave de Negocio y Producto

El motor de procesamiento debe **aislar la voz humana del resto de elementos auditivos**. El texto resultante debe reflejar exclusivamente la palabra hablada, ignorando activamente música de fondo, efectos de sonido (SFX) o ruido ambiental presentes en el vídeo vertical.

---



## 2. Flujo de Datos y Pipelines del Sistema



### 2.1. Pipeline del Backend

El backend sigue un flujo lineal asíncrono y de procesamiento efímero:

`Petición HTTP (URL) -> Validación -> Extracción Audio MP3 -> Inferencia STT (Groq) -> Limpieza -> Respuesta JSON`

1. **Recepción:** Recibe una petición `POST /api/transcribe` con el payload JSON `{ "url": "https://..." }`.
2. **Validación:** Verifica la integridad y estructura del enlace de Instagram.
3. **Extracción:** Descarga únicamente la pista de audio comprimida en disco local mediante un archivo temporal.
4. **Transcripción:** Envía el buffer de audio a la API de Groq ejecutando el modelo Whisper para convertir voz a texto.
5. **Limpieza:** Elimina inmediatamente el archivo de audio local para evitar sobrecargar el sistema de archivos.
6. **Respuesta:** Devuelve un JSON con la cadena de texto limpia del audio transcrito.

---



### 2.2. Pipeline del Frontend

El cliente web gestiona una interfaz reactiva centrada en la experiencia de usuario (UX):

`Input URL -> Estado Loading (Skeleton) -> Renderizado Texto -> Descarga .txt`

1. **Captura:** El usuario pega la URL del Reel en el campo de entrada y presiona el botón de acción.
2. **Estado de Carga:** La interfaz bloquea el formulario y muestra una animación de tipo *Skeleton Loader* informando del proceso.
3. **Manejo de Respuesta:**
  - **Éxito:** Oculta el skeleton, muestra un área de texto con la transcripción obtenida y habilita un botón para descargar el archivo `.txt`.
  - **Error:** Muestra un aviso visual claro con el motivo del fallo (URL inválida, vídeo privado, error de red).
4. **Generación de Archivo:** Al pulsar "Descargar", el navegador genera dinámicamente un Blob de texto y descarga el archivo localmente con codificación UTF-8.

---



## 3. Justificación del Stack Tecnológico



### 3.1. Backend



#### Tecnologías Seleccionadas

- **Python 3.14+ / FastAPI:** Framework web asíncrono de alto rendimiento.
  - **Por qué se usa:** Python es el estándar de la industria en manipulación multimedia e IA. FastAPI ofrece validación automática de datos con Pydantic, soporte nativo de operaciones asíncronas (`async/await`) y tiempos de respuesta mínimos en servidor.
  - **Competidor descartado 1 (Node.js / Express):** Descartado debido a que el ecosistema para interactuar de forma nativa con binarios pesados como `ffmpeg` y herramientas de scraping como `yt-dlp` es menos maduro y más propenso a errores de ejecución.
  - **Competidor descartado 2 (Go / Gin):** Descartado por su verbosidad para un MVP rápido y la falta de librerías nativas mantenidas para extracción de audio en redes sociales.
- **yt-dlp + FFmpeg:** Herramienta de extracción multimedia de código abierto.
  - **Por qué se usa:** Permite descargar únicamente la pista de audio (formato `.mp3`) sin necesidad de procesar ni descargar el archivo de vídeo completo, reduciendo el consumo de ancho de banda y acelerando el proceso por un factor de 10.
  - **Competidor descartado 1 (youtube-dl):** Descartado por falta de mantenimiento; la comunidad de `yt-dlp` publica actualizaciones constantes para adaptarse a los cambios de Instagram.
  - **Competidor descartado 2 (APIs de scraping de terceros):** Descartadas para esta fase por introducir costes fijos por petición. Para un MVP personal, `yt-dlp` es completamente gratuito y suficiente.
- **Groq API (Modelo:** `whisper-large-v3-turbo`**):** Motor de inferencia de voz a texto (STT).
  - **Por qué se usa:** Procesa audios en hardware de arquitectura LPU a velocidades récord (transcribe un Reel en < 0.5 segundos). El modelo Whisper Large v3 es el líder del mercado aislando la voz humana frente a la música de fondo. El tier gratuito de Groq cubre holgadamente las necesidades del MVP.
  - **Competidor descartado 1 (OpenAI Whisper API):** Descartado por mayor latencia de respuesta (3-5 segundos) y por requerir pago por minuto de audio desde la primera petición.
  - **Competidor descartado 2 (Faster-Whisper local):** Descartado por requerir el uso intensivo de la GPU local y elevar los tiempos de procesamiento en máquina.

---



### 3.2. Frontend



#### Tecnologías Seleccionadas

- **Next.js (React) + Tailwind CSS:** Framework frontend reactivo y librería CSS basada en clases de utilidad.
  - **Por qué se usa:** Permite construir una interfaz moderna, limpia y responsive en minutos. Garantiza la preparación de la aplicación para cuando se decida escalar a un modelo SaaS en producción sin reescribir la capa visual.
  - **Competidor descartado 1 (HTML Vanilla + JS + Tailwind CDN):** Descartado por la rigidez a la hora de gestionar estados complejos en la UI (animaciones de carga, deshabilitación de botones y generación del Blob de descarga).
  - **Competidor descartado 2 (Vite + React):** Descartado debido a que Next.js aporta una estructura de carpetas más robusta, enrutado integrado y un estándar más compatible con los agentes de generación de código como Cursor.

---



## 4. Matriz Tecnológica Resumida


| Módulo           | Tecnología         | Función Principal                     | Ventaja Clave                                        |
| ---------------- | ------------------ | ------------------------------------- | ---------------------------------------------------- |
| **Frontend**     | Next.js + Tailwind | Interfaz gráfica y gestión de estados | Reactividad fluida y descarga directa en cliente     |
| **Servidor Web** | FastAPI (Python)   | Endpoint REST y orquestación          | Ejecución asíncrona y tipado estricto con Pydantic   |
| **Scraper**      | yt-dlp + FFmpeg    | Extracción del stream de audio        | Descarga únicamente el audio `.mp3` (ahorro de red)  |
| **Motor IA**     | Groq (Whisper v3)  | Transcripción de Voz a Texto          | Inferencia en < 0.5s e ignorancia de música de fondo |


