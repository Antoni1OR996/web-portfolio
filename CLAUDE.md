# Contexto Global del Proyecto: Portfolio Profesional de Antoni Orengo

## 1. Datos Reales del Propietario (Fuente de Verdad)

- **Nombre:** Antoni Orengo
- **Titular profesional:** Full-Stack Developer | IA & Automatización de Workflows
- **Objetivo:** Conseguir primer empleo como desarrollador junior y mantener el portfolio vivo y actualizado de forma continua.
- **Email:** AntoniOrengoRoset@gmail.com
- **GitHub:** https://github.com/Antoni1OR996
- **LinkedIn:** https://www.linkedin.com/in/antoni-orengo-roset/
- **Foto de perfil:** `/images/perfil-antoni-orengo.jpg` (en `public/images/`; ya optimizada a 512x512)
- **CV descargable:** `/cv-antoni-orengo.pdf` (botón de descarga al final de la página)

## 2. Stack Tecnológico

- **Frontend:** React + JavaScript (ES6+, sin TypeScript) + Vite + Tailwind CSS
- **Iconos:** `lucide-react`
- **Datos:** Sin base de datos. Contenido estático en `src/data/` y proyectos dinámicos consumidos desde la API pública de GitHub (`https://api.github.com/users/Antoni1OR996/repos`).
- **Formulario de contacto:** Envío vía POST a webhook de n8n configurado mediante `VITE_N8N_WEBHOOK_URL` (local en desarrollo; túnel o servicio público en producción).
- **Calidad y Testing:** ESLint, Vitest, React Testing Library y Playwright (E2E).
- **Despliegue:** Contenedor Docker multi-stage (Node build + Nginx) conectado a GitHub con despliegue automático en Render (dominio gratuito).

## 3. Requisitos Funcionales y de Diseño

- **Estética:** Monocromo puro, minimalista, mobile-first y totalmente responsive.
- **Temas (Dark / Light):**
  - Modo oscuro (por defecto): negros elegantes / obsidiana y tipografía blanca de alto contraste.
  - Modo claro: blancos hueso / marfil elegantes y tipografía carbón de alto contraste.
- **Idiomas:** Selector bilingüe Español / Inglés (`ES` / `EN`) sin recargar la página y persistiendo preferencia.
- **Layout:** Barra lateral fija en escritorio (menú adaptable en móvil) con foto de perfil, nombre, titular, enlaces de navegación, selector de idioma y selector de tema. **Prohibido incluir indicador de "disponibilidad online".**
- **Orden de secciones:**
  1. **Sobre mí** (sección principal de bienvenida y perfil).
  2. **Habilidades** (agrupadas por categorías, incluyendo un bloque destacado de IA y Workflows).
  3. **Portfolio** (dinámico desde GitHub API, con filtros por tipo de proyecto). Cada tarjeta muestra estrictamente: Nombre del proyecto, resumen, fecha de última versión, enlace directo a GitHub y nombre del autor (`Antoni Orengo`). Al pulsar un proyecto, lleva directamente a su repositorio en GitHub (sin modal de detalle).
  4. **Contacta** (formulario validado conectado al webhook de n8n) + botón de descarga del CV en PDF al final de la página.
- **Animaciones:** Únicamente transiciones CSS sutiles y minimalistas (sin librerías pesadas de animación).

## 4. REGLA ESTRICTA DE DELEGACIÓN (Para la Sesión Principal)

La sesión principal de Claude Code actúa **exclusivamente como coordinadora**:

- **PROHIBIDO** crear, editar o borrar archivos de código (`src/`, `tests/`, `public/`, `Dockerfile`, `nginx.conf`, `render.yaml`, `package.json`) directamente desde la sesión principal.
- **PROHIBIDO** realizar revisiones de código, auditorías de seguridad o planificación arquitectónica directamente desde la sesión principal.
- Toda tarea técnica debe delegarse **automáticamente** al subagente correspondiente definido en `.claude/agents/`:
  1. Planificación y arquitectura de fase -> `orquestador`
  2. Implementación de código y estilos -> `desarrollador`
  3. Revisión de calidad, accesibilidad y diseño -> `revisor`
  4. Creación y ejecución de tests (Vitest / Playwright / ESLint) -> `tester`
  5. Auditoría de seguridad, CORS, Nginx y variables -> `seguridad`
  6. Dockerización y despliegue automático en Render -> `despliegue`

## 5. REGLA DE APROBACIÓN PASO A PASO (Obligatoria)

El usuario quiere control total sobre cada decisión técnica y de arquitectura:

- Antes de crear archivos, modificar código existente, instalar dependencias o ejecutar despliegues, **detenerse siempre**.
- Presentar de forma breve y clara: qué se va a hacer, qué archivos se tocarán, qué decisiones técnicas se toman y por qué.
- **Esperar aprobación explícita del usuario** antes de ejecutar el siguiente subagente o aplicar cambios.
- **Ideas de diseño:** se registran en `IDEAS.md` (raíz) cuando el usuario las comenta, sin implementarlas. El `orquestador` debe leer `IDEAS.md` al planificar cada fase y proponer cuáles encajan; solo entran en la fase las que el usuario apruebe.
- **Pendientes aplazados:** la conexión del formulario con n8n está en `PENDIENTE-N8N.md` (raíz). Revisarlo al planificar cada fase y obligatoriamente antes de desplegar.
- **Commits:** los realiza la sesión principal únicamente cuando el usuario lo pide de forma explícita (normalmente al cerrar cada fase aprobada por `revisor`), con mensaje descriptivo. Los subagentes nunca hacen commit ni push. Nunca se hace `push` sin petición expresa del usuario.

## 6. Estructura del Proyecto y Convenciones

- Componentes en `src/components/{layout,sections,ui}/`.
- Datos e internacionalización en `src/data/` y `src/i18n/`.
- Servicios externos (GitHub API y webhook n8n) encapsulados en `src/services/`.
- Nunca subir `.env`, `node_modules/` ni `dist/` a Git; mantener `.env.example` sincronizado.
- Fases de construcción:
  - Fase 1: Scaffolding Vite + React + Tailwind, tema oscuro/claro, i18n ES/EN, layout base (sidebar/menú móvil) y secciones placeholder.
  - Fase 2: Sobre mí y Habilidades con contenido real bilingüe (con bloque destacado de IA y Workflows).
  - Fase 3: Servicio de GitHub API (fetch, caché, clasificación por tipo, errores y rate limit).
  - Fase 4: UI del Portfolio (tarjetas, filtros, estados de carga/error).
  - Fase 5: Formulario de contacto con n8n, descarga del CV y `.env.example`.
  - Fase 6: Pulido (responsive, accesibilidad, SEO básico, rendimiento).
  - Fase 7: Suite de tests profesional (ESLint, Vitest, Playwright).
  - Fase 8: Auditoría de seguridad.
  - Fase 9: Docker multi-stage + Nginx y despliegue en Render (incluye decidir cómo exponer el webhook de n8n en producción).
