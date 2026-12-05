# Arquitectura

> Documento vivo. La Fase 1 entrega el esqueleto; cada fase agrega su sección.

## Vista general

```mermaid
flowchart LR
  subgraph Browser
    SPA["Vue 3 + Vuetify 3<br/>(SPA, Pinia, Router)"]
  end

  subgraph Backend["NestJS API (/api/v1)"]
    Auth[auth]
    Tours[tours]
    Bookings[bookings]
    Stats[stats]
    Mail[mail]
    Integrations[integrations]
    Health[health]
  end

  subgraph Data
    Mongo[(MongoDB Atlas M0)]
  end

  subgraph External
    OpenMeteo[Open-Meteo]
    FX[open.er-api.com]
    Brevo[Brevo]
  end

  SPA -->|REST + JWT| Backend
  Backend --> Mongo
  Integrations --> OpenMeteo
  Integrations --> FX
  Mail --> Brevo
```

## Monorepo

```
.
├── backend/            # NestJS 11 · Jest · ts-jest
│   ├── src/
│   │   ├── common/     # filtro global, interceptor de logging, request id
│   │   ├── config/     # esquema zod, carga de .env, catálogo de variables
│   │   ├── database/   # conexión Mongoose con degradación elegante
│   │   └── health/     # /health y /health/integrations
│   └── scripts/        # check-env.ts (CLI de validación)
├── frontend/           # Vue 3 · Vuetify 3 · Pinia · Router · Vitest
├── docs/
└── .github/workflows/  # CI: lint + typecheck + tests + build
```

## Decisiones de la Fase 1

| Decisión | Motivo |
|---|---|
| **npm workspaces** | Sin instalación extra; `npm ci` en CI resuelve todo el monorepo con un lockfile. |
| **NestJS 11, no 12** | Nest 12 es ESM-only y rompe `ts-jest`, que el requisito exige. Nest 11 es CJS y sigue publicado. |
| **Vuetify 3.13** | El requisito pide Vuetify 3; `latest` ya publicaba Vuetify 4. |
| **TypeScript 6 + `overrides`** | TS 6 deprecó `baseUrl`: los `paths` usan rutas relativas. Los `overrides` fuerzan una única copia de `@nestjs/core`, porque dos copias producen dos clases `Reflector` y Nest no resuelve el `ThrottlerGuard`. |
| **Degradación en vez de crash** | Sin `MONGODB_URI` la API arranca, `/health` explica qué falta y las rutas de persistencia fallarán con mensaje claro. |

## Flujo de arranque

1. `src/config/load-env.ts` ejecuta `dotenv` y valida con zod.
2. `AppModule` registra `ConfigModule` (ignorando el archivo, ya cargado), throttler y `DatabaseModule.forRoot()`.
3. Sin URI de Mongo, `DatabaseModule` no importa `MongooseModule`: no hay conexión y `DatabaseStatusService` reporta `not_configured`.
4. `main.ts` aplica helmet, CORS, prefijo `/api/v1`, `ValidationPipe` global, filtro de excepciones, interceptor de log y Swagger en `/api/docs`.
