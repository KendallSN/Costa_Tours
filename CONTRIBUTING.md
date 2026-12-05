# Contribuir

## Requisitos

- Node 22 o superior (el CI usa 22; el proyecto se desarrolló validando sintaxis de Node 26).
- npm 11+.
- Una instancia de MongoDB: Atlas M0 o `mongodb://127.0.0.1:27017`.

```bash
npm install
npm run check:env   # te dice qué variables faltan
npm run dev         # API en :3001, SPA en :5173
```

## Ramas

| Prefijo | Uso |
|---|---|
| `feat/` | Funcionalidad nueva |
| `fix/` | Corrección de bug |
| `docs/` | Solo documentación |
| `chore/` | Tooling, dependencias, CI |
| `refactor/` | Cambio sin cambio de comportamiento |

Ejemplo: `feat/booking-concurrency`.

## Commits — Conventional Commits

```
<tipo>(<alcance>): <descripción en imperativo, en inglés>
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`.

```
feat(bookings): reserve a departure atomically to prevent overselling
fix(auth): rotate refresh tokens on every reuse
docs(readme): document the demo reset cron
```

Reglas:

- **Sin atribución de IA ni `Co-Authored-By`** en los commits.
- El asunto en inglés, máximo 72 caracteres, sin punto final.
- Un commit = una unidad revisable: código + pruebas + docs del mismo comportamiento.

## Calidad

Antes de abrir un PR, los cuatro comandos deben pasar:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

- Formato: Prettier manda. `npm run format` antes de commitear.
- ESLint está en modo estricto (`--max-warnings=0`): un warning rompe el CI.
- Pruebas nuevas para cada regla de negocio. El proyecto usa TDD en la capa de servicios.
- Texto visible en **español**; código, nombres de archivos y commits en **inglés**.

## Variables de entorno

Si agregas una variable:

1. Añádela a `backend/src/config/env.schema.ts` (esquema zod).
2. Añádela a `ENV_CATALOG` en el mismo archivo, con propósito y origen.
3. Añádela a `backend/.env.example` con un placeholder `TU_..._AQUI`.
4. Añádela a `docs/CONFIGURACION_EXTERNA.md` (tabla del backend).

`npm run check:env` debe seguir explicando cada variable.

## Seguridad

- Nunca commitees `.env`, tokens, cadenas de conexión ni datos personales.
- Los datos del seed son ficticios y las reservas son simuladas.
- Si encontrás un secreto en el historial, avisá antes de reescribir historia: se
  revoca la clave primero.

## Pull Requests

- PRs pequeños: ~400 líneas de cambio revisable. Si excede, se parte.
- Completá el checklist del template.
- El CI tiene que estar en verde antes de pedir review.
