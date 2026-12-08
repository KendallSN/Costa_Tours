# Pura Vida Tours (DEMO)

> **Demo system.** Bookings and payments are simulated: no real charge or real reservation is made. Data is fictional and visitor bookings are automatically removed after 24 hours.

A full-stack demo web app for a Costa Rica tour agency. It includes a public tour catalog, a simulated booking flow, demo accounts, an admin tour/image panel, and a NestJS REST API backed by MongoDB.

## Final Product

Pura Vida Tours is a single-page web application (Spanish UI) where users can:

- Browse Costa Rica experiences by category (beach, adventure, nature, culture).
- Open a tour detail page with photo gallery, duration, difficulty, rating, itinerary, includes/excludes, meeting point, and available departures.
- Sign in with a demo tourist account (or create an account) to book a tour.
- Complete a **simulated** reservation (test card `4242`) and receive a reservation code.
- Copy/check the reservation code and view "My reservations".
- (Admin) access `/admin` to create tours and upload/remove tour images.

The backend also exposes Swagger docs and a health endpoint that reports integration status.

## Technologies & Services

<p>
  <img src="https://skillicons.dev/icons?i=vue,vite,ts,vuetify,pinia,nodejs,nestjs,mongodb,jest,git,github,githubactions" alt="Tech stack icons" />
</p>

| Layer | Technology / Service | Use |
|---|---|---|
| Frontend | Vue 3 + TypeScript + Vite | SPA with `<script setup>` components |
| UI | Vuetify 3 + custom CSS | Responsive UI, theme, components |
| State / Routing | Pinia + Vue Router | Auth/session state and guarded routes |
| Backend | NestJS 11 (Node.js) | REST API, validation, guards, Swagger |
| Database | MongoDB Atlas + Mongoose | Tours, departures, users, bookings |
| Auth | JWT + bcryptjs | Login/register, protected routes, admin role |
| Images | Cloudinary | Tour gallery upload/delete (admin) |
| Email | Brevo API (configurable) / console log | Booking confirmation & account-created notification |
| Docs / Health | Swagger + health endpoint | API docs (`/api/docs`) and integration status |
| Testing | Vitest + Jest | Frontend and backend tests |
| CI | GitHub Actions | Lint/typecheck/test workflow |
| Deploy | Render (single service option) | Backend can serve built frontend (`frontend/dist`) |

## Main Functionalities

### Public
- **Home:** hero, featured categories, and highlighted tours.
- **Tour catalog:** list tours with category filter/search/sort and pagination.
- **Tour detail:** image carousel, tour info, itinerary, availability, and booking CTA.
- **Auth:** register, login, demo tourist one-click login; admin login by credentials (admin demo button hidden from UI).

### Booking (Demo)
- **Protected booking flow:** booking requires an authenticated session.
- **Availability-aware reservation:** selects departure and guests.
- **Simulated payment:** only test card ending `4242` is accepted.
- **Confirmation:** shows reservation code, summary, and copy-code action.
- **My reservations:** lists reservations for the logged-in user; lookup/cancel supported by API.

### Admin
- **Admin panel (`/admin`):** create tours and manage tour photos.
- **Cloudinary gallery:** upload/remove images (stored as URL + public id).

### Backend / Platform
- **REST API:** versioned under `/api/v1`.
- **Validation & security basics:** DTO validation, JWT auth guard, role guard, CORS/helmet.
- **Email notifications:** account creation and booking confirmation (console by default; real send via Brevo when configured).
- **Health & docs:** `/api/v1/health` and Swagger `/api/docs`.
- **Single deploy mode:** backend serves `frontend/dist` when present (same-origin SPA + API).

## Quick Start

### Option A — no credentials (local demo)
Uses in-memory MongoDB, seeds demo data, and starts the API.

```bash
npm install
npm run dev:local        # API + in-memory Mongo + seed (no .env required)
npm run dev:frontend     # in another terminal: SPA at http://localhost:5173
```

### Option B — with your MongoDB Atlas
```bash
npm install
npm run check:env        # shows missing env vars
npm run seed             # idempotent demo seed
npm run dev
```

- API: http://localhost:3001/api/v1
- Swagger: http://localhost:3001/api/docs
- SPA: http://localhost:5173

## Demo Accounts

- Tourist (visible demo login): `turista@puravida.demo` / `Demo1234!`
- Admin (manual login): `admin@puravida.demo` / `Demo1234!`

## Email (optional)

Default is `MAIL_PROVIDER=console` (emails are printed to API logs).

For real email with Brevo, set in `backend/.env`:

```env
MAIL_PROVIDER=brevo
MAIL_API_KEY=your_brevo_api_key
MAIL_FROM="Pura Vida Tours <verified-sender@yourdomain.com>"
FRONTEND_URL=http://localhost:5173
```

Restart the backend after changing `.env`.

## Render (single deploy)

- **Build Command**
  ```bash
  npm install && npm run build -w frontend && npm run build -w backend
  ```
- **Start Command**
  ```bash
  npm run start:prod -w backend
  ```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run API + SPA in parallel |
| `npm run dev:local` | API with in-memory MongoDB + seed |
| `npm run dev:frontend` | SPA only |
| `npm run seed` | Idempotent demo seed |
| `npm run build` | Build both workspaces |
| `npm run lint` | Lint both workspaces |
| `npm run typecheck` | TypeScript checks |
| `npm run test` | Jest + Vitest |
| `npm run check:env` | Validate env configuration |

## Docs

- [Architecture](docs/ARQUITECTURA.md)
- [Technical decisions](docs/DECISIONES.md)
- [External setup](docs/CONFIGURACION_EXTERNA.md)
- [Contributing](CONTRIBUTING.md)

## License

Private/demo project.
