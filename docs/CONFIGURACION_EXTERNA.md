# Configuración externa — guía paso a paso

> **Estado:** Fase 1 entregada. Este documento ya contiene la tabla resumen, las
> variables de entorno completas y el checklist de producción. Las capturas y los
> pasos detallados de cada proveedor se completan en la Fase 7, cuando se hace el
> despliegue real.
>
> Regla de oro: **ninguna clave se escribe en el chat ni en el repositorio.** Se
> pega en `backend/.env` (local, ignorado por git) o en el panel del hosting.

## 1. Tabla resumen

| # | Servicio | Para qué se usa | ¿Obligatorio? | Costo | Variable(s) de entorno | Dónde se configura |
|---|----------|-----------------|---------------|-------|------------------------|--------------------|
| 1 | GitHub | Repositorio, CI (Actions), cron de reinicio del seed, badges | Sí | Gratis | — (secretos del repo) | github.com |
| 2 | MongoDB Atlas M0 | Persistencia de tours, reservas, reseñas, auditoría | Sí | Gratis (512 MB) | `MONGODB_URI` | Panel de Atlas y `backend/.env` |
| 3 | Brevo | Envío real de los correos de confirmación/cancelación | Sí para correo real | Gratis (~300/día) | `MAIL_PROVIDER`, `MAIL_FROM`, `MAIL_API_KEY` | Panel de Brevo |
| 4 | Open-Meteo | Pronóstico del clima por coordenadas y fecha | No (con respaldo) | Gratis, sin clave | `WEATHER_BASE_URL` | Solo `.env` |
| 5 | open.er-api.com | Tipo de cambio USD→CRC | No (con respaldo) | Gratis, sin clave | `EXCHANGE_RATE_BASE_URL`, `EXCHANGE_RATE_FALLBACK_CRC` | Solo `.env` |
| 6 | Render | Hosting del backend NestJS | Sí | Gratis (se duerme) | Todas las del backend | Panel de Render |
| 7 | Vercel | Hosting del frontend Vue | Sí | Gratis | `VITE_API_URL` | Panel de Vercel |
| 8 | Secretos propios | Firma de JWT y protección del reset del seed | Sí en producción | — | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CRON_TOKEN` | Generados por el desarrollador |
| 9 | CORS y URLs | Permitir el origen del SPA y armar enlaces en correos | Sí | — | `FRONTEND_URL`, `CORS_ORIGIN` | Panel del backend |
| 10 | Cloudflare Turnstile | Captcha invisible en el formulario de reserva | Recomendado | Gratis | `TURNSTILE_SECRET_KEY` + `VITE_TURNSTILE_SITE_KEY` | Panel de Cloudflare |
| 11 | Dominio propio | URL memorable y correo sin advertencias | Opcional | ~10–15 USD/año | Actualiza `FRONTEND_URL`, `CORS_ORIGIN`, `MAIL_FROM` | Registrador + DNS |
| 12 | UptimeRobot / Sentry | Evitar el cold start y capturar errores | Opcional | Gratis | `SENTRY_DSN` | Paneles respectivos |
| 13 | Cloudinary | Almacenar las fotos de cada tour (subir/quitar desde el panel admin) | No | Gratis (plan demo) | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary Console |
| 13 | Imágenes | Reemplazo de placeholders | No | — | — | `frontend/public/images/` |

## 2. Variables del backend

Todas se leen desde `backend/.env` en local y desde el panel del hosting en
producción. Validas con `npm run check:env`.

| Variable | Ejemplo (placeholder) | Obligatoria | Si falta | Dónde se obtiene |
|---|---|---|---|---|
| `NODE_ENV` | `development` | Sí | Se asume `development` | Manual |
| `PORT` | `3001` | No | 3001 | El hosting suele inyectarlo |
| `APP_VERSION` | `0.1.0` | No | `0.1.0` | Manual |
| `DEMO_MODE` | `true` | No | `true` | Manual |
| `MONGODB_URI` | `mongodb+srv://USER:PASS@cluster.mongodb.net/pura-vida-tours` | **Sí** | La API arranca en modo degradado, sin persistencia | Atlas → Connect → Drivers |
| `JWT_ACCESS_SECRET` | `TU_ACCESS_SECRET_AQUI` (≥32 chars) | Sí en producción | En desarrollo usa un valor de prueba y avisa por consola | `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `JWT_REFRESH_SECRET` | `TU_REFRESH_SECRET_AQUI` (≥32 chars) | Sí en producción | Igual que arriba, con **otro** valor | El mismo comando |
| `JWT_ACCESS_TTL` | `15m` | No | 15m | Decisión interna |
| `JWT_REFRESH_TTL` | `7d` | No | 7d | Decisión interna |
| `FRONTEND_URL` | `https://tu-frontend.vercel.app` | No | `http://localhost:5173` | Vercel |
| `CORS_ORIGIN` | `https://tu-frontend.vercel.app` | No | `http://localhost:5173` | Vercel (admite lista separada por comas) |
| `MAIL_PROVIDER` | `console` \| `ethereal` \| `brevo` | No | `console` (imprime el correo en el log) | Manual |
| `MAIL_FROM` | `Pura Vida Tours <no-reply@tu-remitente>` | No | `no-reply@localhost` | Remitente verificado en Brevo |
| `MAIL_API_KEY` | `TU_API_KEY_AQUI` | Si `MAIL_PROVIDER=brevo` | `/health/integrations` marca el correo como `not_configured` | Brevo → SMTP & API → API Keys |
| `MAIL_DAILY_LIMIT_PER_RECIPIENT` | `3` | No | 3 | Decisión interna |
| `MAIL_MIN_INTERVAL_SECONDS` | `60` | No | 60 | Decisión interna |
| `WEATHER_BASE_URL` | `https://api.open-meteo.com/v1/forecast` | No | Valor por defecto | Open-Meteo |
| `EXCHANGE_RATE_BASE_URL` | `https://open.er-api.com/v6/latest/USD` | No | Valor por defecto | open.er-api.com |
| `EXCHANGE_RATE_FALLBACK_CRC` | `515` | No | 515 | Referencia manual |
| `BOOKING_TTL_HOURS` | `24` | No | 24 | Decisión interna |
| `CRON_TOKEN` | `TU_CRON_TOKEN_AQUI` | No | El endpoint de reinicio rechaza toda petición | Generado con `crypto.randomBytes(32)` |
| `THROTTLE_TTL_MS` | `60000` | No | 60000 | Decisión interna |
| `THROTTLE_LIMIT` | `20` | No | 20 | Decisión interna |
| `TURNSTILE_SECRET_KEY` | `TU_TURNSTILE_SECRET_AQUI` | No | Sin captcha; el resto del anti-abuso sigue activo | Cloudflare Turnstile |
| `SENTRY_DSN` | (vacío) | No | Sin reporte de errores | Sentry |
| `LOG_LEVEL` | `info` | No | `info` | Manual |
| `CLOUDINARY_CLOUD_NAME` | `mi-cloud` | Para subir fotos de tours | La subida de imágenes responde 503 con instrucciones | Cloudinary Console → Dashboard |
| `CLOUDINARY_API_KEY` | `123456789012345` | Para subir fotos de tours | Igual que arriba | Cloudinary Console → Dashboard |
| `CLOUDINARY_API_SECRET` | (secreto) | Para subir/borrar fotos | Igual que arriba. **Nunca** va al frontend | Cloudinary Console → Dashboard |

## 3. Variables del frontend

Se definen en Vercel (o en `frontend/.env.local` durante el desarrollo). En Vite
solo las variables con prefijo `VITE_` llegan al navegador: **nunca** pongas un
secreto ahí.

| Variable | Ejemplo | Obligatoria | Si falta | Dónde se obtiene |
|---|---|---|---|---|
| `VITE_API_URL` | `https://tu-backend.onrender.com/api/v1` | Sí | Las llamadas apuntan a `http://localhost:3001/api/v1` | URL del backend desplegado |
| `VITE_TURNSTILE_SITE_KEY` | `TU_SITE_KEY_PUBLICA` | No | Formulario sin captcha | Cloudflare Turnstile |
| `VITE_APP_ENV` | `demo` | No | `demo` | Manual |

## 4. Checklist de puesta en producción

- [ ] Crear el repositorio en GitHub y subir `main`.
- [ ] Verificar que el workflow **CI** está en verde en la pestaña Actions.
- [ ] Crear el clúster M0 en Atlas, el usuario de base de datos y el acceso de red.
- [ ] Pegar `MONGODB_URI` en `backend/.env` y ejecutar `npm run seed` (llega en la Fase 2).
- [ ] Crear la cuenta de Brevo, verificar el remitente y generar la API key.
- [ ] Generar `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` y `CRON_TOKEN`.
- [ ] Desplegar el backend en Render con todas las variables y health check `/api/v1/health`.
- [ ] Desplegar el frontend en Vercel con `VITE_API_URL` apuntando al backend.
- [ ] Actualizar `FRONTEND_URL` y `CORS_ORIGIN` en Render con la URL de Vercel.
- [ ] Hacer una reserva de prueba y confirmar que el correo llega (revisar spam).
- [ ] Configurar UptimeRobot o cron-job.org cada 10–14 minutos contra `/api/v1/health`.
- [ ] Entrar a `/api/v1/health/integrations` como admin y ver todo en verde.

## 5. Verificación rápida

```bash
npm run check:env          # dice exactamente qué falta y dónde conseguirlo
curl http://localhost:3001/api/v1/health
curl http://localhost:3001/api/v1/health/integrations
```

## 6. Cloudinary (fotos de tours)

Las fotos del catálogo viven en Cloudinary, no en el repositorio. Con las tres
variables configuradas en `backend/.env`, un administrador puede subir una
imagen desde **/admin** (o con `POST /api/v1/tours/:id/images`) y quitarla con
`DELETE /api/v1/tours/:id/images?publicId=...`; al quitarla también se borra el
asset remoto. El backend guarda la URL y el `public_id` juntos en el tour.

Sin credenciales la app funciona igual: los tours sin fotos propias muestran la
imagen de categoría incluida en `frontend/public` como respaldo, y un intento de
subida responde `503` indicando qué variables faltan.

Para obtenerlas: Cloudinary Console → **Dashboard** → *Cloud name*, *API Key* y
*API Secret*. No expongas el secreto en el frontend ni en `VITE_*`.
