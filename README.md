# 🏝️ Pura Vida Tours (DEMO)

![CI](../../actions/workflows/ci.yml/badge.svg)

> **🧪 Sistema de demostración.** Las reservas y los pagos son simulados: no se
> realiza ningún cargo ni reserva real. Los datos son ficticios y las reservas de
> visitantes se eliminan automáticamente a las 24 horas.

Sistema completo de una agencia de tours y experiencias en Costa Rica: catálogo
con disponibilidad y clima, reserva con pago simulado, voucher con QR, correos de
confirmación, gestión de reservas y panel administrativo con métricas.

**Stack:** Vue 3 · Vuetify 3 · Pinia · NestJS · MongoDB Atlas · Jest · Vitest · GitHub Actions.

---

## Estado del proyecto

| Fase | Alcance | Estado |
|---|---|---|
| 1 | Monorepo, tooling, CI, validación de entorno, degradación de MongoDB, `health`, Swagger | ✅ |
| 2 | Modelos, seed, auth, tours, salidas, reservas con control de concurrencia | ✅ |
| 3 | Clima, tipo de cambio, correo, QR/.ics, anti-abuso, `health/integrations` real | ⏳ |
| 4 | Las 6 agregaciones, endpoints de admin, auditoría | ⏳ |
| 5 | Frontend público: tema, home, catálogo, detalle, flujo de reserva | ✅ |
| 6 | Mi cuenta, panel admin, pruebas de componentes | 🔄 |
| 7 | Documentación final, despliegue y checklist de calidad | ⏳ |

## Arranque rápido

**Opción A — sin credenciales (evaluar la demo al instante).** Usa una MongoDB en
memoria, siembra los datos y levanta la API; la SPA corre en otra terminal.

```bash
npm install
npm run dev:local        # API + Mongo en memoria + seed (no requiere .env)
npm run dev:frontend     # en otra terminal: SPA en http://localhost:5173
```

**Opción B — con tu MongoDB Atlas persistente.**

```bash
npm install
npm run check:env        # indica exactamente qué variables faltan y dónde obtenerlas
npm run seed             # siembra idempotente de datos de demostración
npm run dev
```

- API: <http://localhost:3001/api/v1>
- Swagger: <http://localhost:3001/api/docs>
- SPA: <http://localhost:5173>

Sin `MONGODB_URI` la API arranca igual y `/api/v1/health` explica qué falta. Es
deliberado: el proyecto tiene que poder evaluarse sin credenciales.

### Fotos de tours (Cloudinary)

Las imágenes del catálogo viven en Cloudinary, no en el repositorio. Un
administrador puede crearlas y subirlas/quitarles fotos desde **/admin** (login
demo `admin@puravida.demo` / `Demo1234!`). Si faltan las credenciales
(`CLOUDINARY_*`), la app funciona igual: los tours sin foto propia muestran la
imagen de categoría incluida como respaldo. Detalle en
[Configuración externa](docs/CONFIGURACION_EXTERNA.md).

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta API y SPA en paralelo |
| `npm run dev:local` | API con MongoDB en memoria + seed (sin `.env`) |
| `npm run dev:frontend` | Solo la SPA (útil junto a `dev:local`) |
| `npm run seed` | Siembra idempotente de datos de demostración |
| `npm run build` | Compila ambos proyectos |
| `npm run lint` | ESLint estricto en ambos workspaces |
| `npm run typecheck` | TypeScript sin emitir |
| `npm run test` | Jest + Vitest |
| `npm run test:cov` | Igual, con cobertura |
| `npm run check:env` | Valida variables de entorno |

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Decisiones técnicas (ADR)](docs/DECISIONES.md)
- [Configuración externa paso a paso](docs/CONFIGURACION_EXTERNA.md)
- [Contribuir](CONTRIBUTING.md)
