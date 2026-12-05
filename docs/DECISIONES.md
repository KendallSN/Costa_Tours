# Decisiones (ADR cortos)

Cada entrada registra una decisión, su contexto y la consecuencia. Formato:
**contexto → decisión → consecuencia**.

---

## ADR-001 · Monorepo con npm workspaces

**Contexto.** El requisito pide `/backend` y `/frontend` y un único CI, con pnpm
o npm. En la máquina de desarrollo no hay pnpm instalado.

**Decisión.** npm workspaces con un `package-lock.json` en la raíz.

**Consecuencia.** `npm ci` instala ambos proyectos en un paso y el CI necesita un
solo cache. Renunciamos a la velocidad de pnpm; no hay riesgo de dependencias
duplicadas entre workspaces.

---

## ADR-002 · NestJS 11 en lugar de 12

**Contexto.** `npm install` en diciembre de 2026 resolvió NestJS 12, que
distribuye `@nestjs/common` como **ESM-only**. `ts-jest` ejecuta CommonJS y falla
con `Must use import to load ES Module`.

**Decisión.** Fijar la familia `@nestjs/*` a la línea 11 (CJS).

**Consecuencia.** Jest funciona sin configuración ESM experimental. Revisar esta
decisión cuando el proyecto migre a `ts-jest` ESM o a otro runner.

---

## ADR-003 · Una sola copia de `@nestjs/core`

**Contexto.** `@nestjs/throttler` acepta core `^11 || ^12`; npm dejó una copia 12
anidada y otra 11 en el workspace. Dos copias significan dos clases `Reflector`
distintas y Nest no puede inyectar el `ThrottlerGuard`.

**Decisión.** `overrides` en el `package.json` raíz fijan `@nestjs/core` y
`@nestjs/common` a `^11.2.12`, más una instalación limpia.

**Consecuencia.** Una única copia física. Cualquier actualación de Nest exige
actualizar los overrides en el mismo commit.

---

## ADR-004 · MongoDB opcional con degradación elegante

**Contexto.** Un reclutador clona el repo sin credenciales. Si la API muere al
arrancar, el proyecto parece roto.

**Decisión.** `DatabaseModule.forRoot()` importa `MongooseModule` solo si existe
`MONGODB_URI`. Sin URI, la app arranca y `/api/v1/health` reporta
`database.state = "not_configured"` con instrucciones.

**Consecuencia.** Menos "fail fast" en producción (con URI ausente el error es
visible en `/health`, no en el arranque), pero el proyecto es evaluable sin
credenciales. En producción `check:env` y el esquema zod sí exigen la URI.

---

## ADR-005 · Un catálogo de variables junto al esquema

**Contexto.** El requisito pide que `check:env` diga *qué falta y dónde
conseguirlo*, no solo "variable ausente".

**Decisión.** `ENV_CATALOG` vive en `env.schema.ts`, al lado del esquema zod.

**Consecuencia.** Agregar una variable obliga a editar esquema y catálogo en el
mismo archivo y a actualizar `.env.example`; el PR template lo recuerda.
