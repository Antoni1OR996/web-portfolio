# IDEAS.md — Banco de ideas de diseño y mejoras

Registro vivo de ideas durante el desarrollo. Las ideas **no se implementan** hasta que el usuario las aprueba y entran en una fase. El `orquestador` lo lee al planificar cada fase.

## Pendientes

- [x] Anillo de foco del botón ES: queda cuadrado en el lado derecho y se solapa con EN · Selector de idioma · Fase 6 (pulido) · Propuesta: `focus-visible:z-10`. · Hecho en la Fase 6.
- [x] `transition-colors` anima también `outline-color` y retrasa 200 ms el anillo de foco · Selector de idioma y tema · Fase 6 · Propuesta: `transition-[background-color,color]`. · Hecho en la Fase 6.
- [x] Comprobar que "Portfolio" y "Contacta" se activan en el menú (hoy no lo hacen en móvil/tablet vertical por ser secciones vacías) al llegar al final de la página con contenido real · Navegación (`useActiveSection`) · Fase 5/6. · Hecho en la Fase 6.
- [x] Traducir el `<meta description>` de `index.html` según idioma · SEO · Fase 6. · Hecho en la Fase 6.
- [x] Ampliar la foto de perfil: al pasar el ratón por encima (escritorio) o al pulsarla (móvil) · Sidebar / Avatar · Fase 6 · Nota: sin modal pesado, solo transición CSS; la foto actual es 512x512, suficiente para ampliar; si es un visor al hacer clic, cuidar accesibilidad (teclado y Escape). · Hecho en la Fase 6.
- [x] Alto contraste de Windows (forced colors): el selector ES/EN y el enlace activo del menú no muestran cuál está seleccionado · Sidebar · Fase 6. · Hecho en la Fase 6.
- [x] Separar el anillo de foco del contenido tras reintentar la carga · Portfolio · Fase 6 · Propuesta: `rounded-lg focus-visible:outline-offset-8!`. · Hecho en la Fase 6.
- [x] Mover la composición de mensajes de `PortfolioSection.jsx` a `src/utils/portfolio.js` para poder probarla · Portfolio · Fase 6. · Hecho en la Fase 6.
- [x] Footer con botón de descarga del CV (`/cv-antoni-orengo.pdf`) · Layout · Hecho en la Fase 5.

- [x] Contador de caracteres en el mensaje (asociado con `aria-describedby`, sin `maxlength`) · Contacta · Fase 6. · Hecho en la Fase 6.
- [x] Volver a anunciar el aviso al reenviar sin cambios · Contacta · Fase 6. · Hecho en la Fase 6.
- [x] Menú activo en ventanas muy altas y estrechas (p. ej. 900x2000): activar la última sección al llegar al final · `useActiveSection` · Fase 6. · Hecho en la Fase 6.
- [x] Quitar el código redundante de errores y endurecer la validación del correo (`a@b..com`) · `contactForm.js` · Fase 6 o al conectar n8n. · Hecho en la Fase 6.

- [ ] Al publicar: añadir `canonical`, `og:url`, `og:image`, `twitter:image` y `sitemap.xml` con la URL de Render · SEO · Fase 9.

## Aprobadas (asignadas a una fase)

_(ninguna todavía)_

## Descartadas

- Mover el foco al abrir el menú móvil (o `inert` en `<main>`) · decisión del usuario en la revisión de la Fase 1.
- Subir el contraste de `--c-line` (bordes) · decisión del usuario en la revisión de la Fase 1.
- Cambiar `aria-current="true"` a `"location"` · decisión del usuario en la revisión de la Fase 1.

## Cómo añadir una idea

Dile la idea a la sesión principal en el chat. Se apunta aquí con: descripción, sección afectada y fase sugerida. Nada se implementa sin tu aprobación.
