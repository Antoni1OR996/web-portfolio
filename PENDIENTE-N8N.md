# PENDIENTE — Conexión del formulario de contacto con n8n

Aplazado por decisión del usuario (2026-12-23, planificación de la Fase 5). Se implementa cuando Antoni entregue su workflow de gestión de mensajes. **No cerrar el proyecto ni desplegar (Fase 9) sin revisar este archivo.**

## Estado mientras tanto
El formulario (nombre, correo, asunto, mensaje; todos obligatorios) no envía a n8n: al pulsar enviar abre el correo del visitante con el mensaje ya escrito (`mailto`).

## Qué falta
- [ ] Recibir el workflow del usuario (export sin credenciales ni datos reales) y ver qué campos espera y qué responde.
- [ ] Ajustar el contrato. Propuesta de partida:
  - `POST` JSON: `name`, `email`, `subject`, `message`, `language`, `contact_ref` (honeypot), `source: "portfolio"`, `sentAt`.
  - Éxito: estado 2xx **y** cuerpo `{"ok": true}`.
- [ ] `src/services/contact.js`: POST con timeout de 10 s, errores y validación de la URL; sin reintentos automáticos.
- [ ] Antispam: honeypot `contact_ref`, mínimo 3 s antes de enviar, y comprobar el honeypot también en n8n.
- [ ] Estados de envío, éxito y error (conservar el texto; ofrecer `mailto` si falla).
- [ ] `.env.example` con `VITE_N8N_WEBHOOK_URL` vacía (todo `VITE_*` es visible en el navegador: nada de secretos).
- [ ] CORS en el nodo Webhook: `http://localhost:5173,http://localhost:4173` y, en la Fase 9, el dominio de Render.
- [ ] Revisar el texto de privacidad si el workflow guarda datos o los procesa con IA.
- [ ] Tests del servicio con `fetch` simulado.
- [ ] Fase 9: exponer el webhook (túnel o servicio público) y añadir rate limit.

## Relacionado: publicar el workflow
- [ ] El usuario quiere subirlo a GitHub y mostrarlo en el Portfolio. Antes: revisar que no lleve credenciales, correos reales ni URLs privadas; después, añadir el repositorio a la lista autorizada en `src/data/projectRules.js` con su resumen ES/EN.
