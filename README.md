# 🎟️ Eventra: Event Ticket Booking System

[![CI](https://github.com/shivakrishna950/TicketBookingsystem/actions/workflows/ci.yml/badge.svg)](https://github.com/shivakrishna950/TicketBookingsystem/actions/workflows/ci.yml)

Eventra is a full-stack event ticket booking app. Users sign up, browse and search upcoming concerts, conferences, sports matches and theatre shows, book tickets and manage their bookings. Admins create, edit and delete events and release more seats.

**🌐 Live demo: https://ticket-bookingsystem-six.vercel.app**

It was built for the Incubyte TDD kata with **test-driven development**: the backend was written in Red → Green → Refactor steps, which you can follow in the commit history.

| | |
|---|---|
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, React Router, Vite, Geist font, Phosphor icons |
| **Backend** | Node.js, Express 5, TypeScript, Zod validation, JWT auth (bcrypt password hashing) |
| **Database** | PostgreSQL 16 with the Prisma ORM and migrations |
| **Tests** | Jest + Supertest (API, against a real PostgreSQL test database); Vitest + React Testing Library (UI) |

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Running the tests](#running-the-tests)
- [CI/CD](#cicd)
- [Deployment](#deployment)
- [API reference](#api-reference)
- [Business rules and design decisions](#business-rules-and-design-decisions)
- [Project structure](#project-structure)
- [My AI Usage](#my-ai-usage)

---

## Features

**Public landing page** at `/`, built from a landing page design skill (plan in [`docs/LANDING_PAGE.md`](docs/LANDING_PAGE.md)): hero with one primary action (*Create free account*), a large tagline whose words light up one at a time as you scroll, benefits, how it works, facts about how it is built (no invented testimonials or customer numbers), a FAQ (also published as `FAQPage` structured data) and a final call to action. There are also privacy and terms pages, a branded 404, a skip to content link, and title, description and social sharing tags.

**Design system: "iron and emerald"**, an original dark cinematic theme (it uses no names, logos or artwork from any film or studio):
- **Type:** one typeface (Geist; Geist Mono only for codes and prices), named text styles (`heading-1` to `caption-5`) on Tailwind's scale, no ultra bold weights.
- **Colour and spacing:** flat backgrounds from a fixed set of dark surfaces with one emerald accent. The only gradient is on hero heading text. Spacing comes from a fixed scale.
- **Motion:** one weighted easing curve for all motion, sections that rise into view once, and a floating navbar with a full height mobile menu whose links rise in one after another.
- **Accessibility:** every animation respects "reduce motion".

**For everyone (logged in)**
- Register and log in. Sessions use JWT access tokens. Both forms are validated in the browser with **Zod** (the same rules as the API): clear per-field messages, a show/hide password toggle, and a "confirm password" check.
- **Light and dark mode** with a toggle in the navbar and on the login page. It follows the system setting until you choose, remembers your choice, and never flashes the wrong theme on load.
- A dashboard of all upcoming events (`/events`), soonest first, with an icon and badge colour per category, a price and a live seat count ("4 seats left" turns amber when seats run low).
- Search and filter by free text (name or venue), category, date range and price range.
- A **Book** button with a ticket picker (− / + or type a number) and a live total. The button is disabled and labelled **Sold out** or **Event started** when booking isn't possible.
- A **My bookings** page with stats (upcoming bookings, active tickets, total spent), status badges, and a **Cancel booking** button (with a confirmation step) only on bookings that can still be cancelled.

**For admins**
- Create events (the event code must be unique, ignoring case), edit event details, delete events, and add seats, all from dialogs on the dashboard.
- **Event pictures**: drag and drop or choose a JPEG, PNG or WebP in the event form. The browser resizes it (max 1600 px, JPEG) before upload; the API checks the type by its file signature and limits it to 2 MB, stores it in PostgreSQL, and serves it with long-lived caching. Events without a picture show category artwork.
- Server errors are shown in the dialog, e.g. `An event with code "CONC-001" already exists`.

**3D effects**: event cards and the dashboard banner tilt toward the mouse in 3D, and the tickets on the login page sit at different depths so they move with parallax. It's pure CSS 3D transforms driven by a small tested hook, with no extra library and no re-render per mouse move. It is switched off on touch screens and for people who set "reduce motion".

**Robot mascot**: every 25 to 60 seconds a tiny hand-drawn SVG iron robot (an original character) peeks up from the bottom of the screen, scanning left and right with its emerald eye while a spark pops up, or clanks across it with a wobbling antenna and exhaust puffs, then disappears. It is purely decorative: hidden from screen readers, clicks pass through it, it sits below dialogs and toasts, and it never appears for people who set "reduce motion".

**UX details**: responsive layout from phone to desktop, skeleton loading states, empty and error states with a retry button, toast notifications, accessible dialogs (Escape to close, labelled fields, `role="alert"` errors), and native date pickers that match the theme.

---

## Screenshots

| | |
|---|---|
| **Landing page (dark)**<br>![Landing dark](docs/screenshots/20-landing-hero-dark.png) | **Landing page (light)**<br>![Landing light](docs/screenshots/21-landing-hero-light.png) |
| **Whole landing page**<br><img src="docs/screenshots/22-landing-full-dark.png" width="400"> | **Branded 404**<br>![404](docs/screenshots/23-not-found.png) |
| **Mobile: landing**<br><img src="docs/screenshots/25-mobile-landing.png" width="260"> | **Mobile: full height menu**<br><img src="docs/screenshots/24-mobile-menu.png" width="260"> |
| **Events dashboard**<br>![Dashboard](docs/screenshots/02-events-dashboard.png) | **Search & filters**<br>![Search](docs/screenshots/03-search-filters.png) |
| **Booking tickets**<br>![Booking dialog](docs/screenshots/04-booking-dialog.png) | **My bookings**<br>![My bookings](docs/screenshots/05-my-bookings.png) |
| **Cancel with confirmation**<br>![Cancel](docs/screenshots/06-cancel-confirm.png) | **Cancelled booking**<br>![Cancelled](docs/screenshots/07-booking-cancelled.png) |
| **Admin dashboard**<br>![Admin](docs/screenshots/09-admin-dashboard.png) | **Admin: duplicate code rejected**<br>![Duplicate](docs/screenshots/10-admin-create-duplicate.png) |
| **Admin: add seats**<br>![Add seats](docs/screenshots/11-admin-add-seats.png) | **Admin: edit event**<br>![Edit](docs/screenshots/12-admin-edit.png) |
| **Register**<br>![Register](docs/screenshots/01-register.png) | **Login error**<br>![Login](docs/screenshots/08-login-error.png) |
| **Login: Zod validation**<br>![Validation](docs/screenshots/19-login-validation.png) | **Dark mode: login**<br>![Dark login](docs/screenshots/18-dark-login.png) |
| **Admin: event picture**<br>![Picture](docs/screenshots/15-admin-event-picture.png) | **Dark mode: events**<br>![Dark events](docs/screenshots/16-dark-events.png) |
| **Dark mode: my bookings**<br>![Dark bookings](docs/screenshots/17-dark-my-bookings.png) | |
| **Mobile: login**<br><img src="docs/screenshots/13-mobile-login.png" width="260"> | **Mobile: events**<br><img src="docs/screenshots/14-mobile-events.png" width="260"> |

---

## Getting started

### Prerequisites
- Node.js 20 or newer (developed on Node 22)
- PostgreSQL 14 or newer. Either use the included Docker Compose file or a local install.

### 1. Start PostgreSQL

**Option A: Docker (recommended)**
```bash
docker compose up -d
```
This starts PostgreSQL on port 5432 with user and password `eventra`, and creates the `eventra` and `eventra_test` databases.

**Option B: a local PostgreSQL install**
```bash
psql -U postgres -c "CREATE USER eventra WITH PASSWORD 'eventra' CREATEDB;"
```
```bash
createdb -U postgres -O eventra eventra
```
```bash
createdb -U postgres -O eventra eventra_test
```

### 2. Backend (API on http://localhost:4000)
```bash
cd backend
npm install
cp .env.example .env            # adjust if your database URL differs
cp .env.test.example .env.test  # test database used by npm test
npx prisma migrate deploy       # create the tables
npm run db:seed                 # admin account + 8 sample events
npm run dev
```

### 3. Frontend (app on http://localhost:5173)
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
In development, Vite proxies `/api` to `http://localhost:4000`. For a separate deployment, set `VITE_API_URL` (see `frontend/.env.example`) and set `CORS_ORIGIN` in the backend `.env`.

### 4. Log in
| Role | Email | Password |
|---|---|---|
| Admin | `admin@eventra.dev` | `Admin@12345` (set by `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`) |
| User | register a new account on the sign up page | |

### Production build
```bash
cd backend && npm run build && npm start
```
```bash
cd frontend && npm run build   # static files in frontend/dist
```

---

## Running the tests

```bash
cd backend && npm test             # or: npm run test:coverage
```
```bash
cd frontend && npm test            # or: npm run test:coverage
```

Both apps also have `npm run lint` (oxlint, warnings fail the build) and `npm run typecheck`.

| Suite | Result | Line coverage |
|---|---|---|
| Backend: Jest + Supertest, real PostgreSQL | **130 / 130 passed** | 98.03% |
| Frontend: Vitest + React Testing Library | **131 / 131 passed** | 88.71% |

The full output, including per-file coverage, is in **[docs/TEST_REPORT.md](docs/TEST_REPORT.md)**.

The backend tests are integration tests: they call the real Express app over HTTP and check both the responses and the database. They cover real database behaviour, including unique constraints, transactions and row locking. One test fires two bookings at the same time and checks that the event is never oversold.

---

## CI/CD

```
 git push / pull request
        │
        ▼
 GitHub Actions CI (.github/workflows/ci.yml), two jobs in parallel
   backend:  npm ci → lint → typecheck → tests on a PostgreSQL 16 service container → build
   frontend: npm ci → lint → typecheck → tests → build
   (JUnit test results and coverage are uploaded as build artifacts)
        │
        ├──► Render  deploys the API only when CI passes on main
        │            (autoDeployTrigger: checksPass)
        └──► Vercel  builds and deploys the frontend on every push to main;
                     pull requests get their own preview URL
```

- **CI** runs on every push to `main` and on every pull request. A red check blocks the API deploy.
- **CD:** the API's start command applies database migrations before it serves traffic (`prisma migrate deploy`), so schema changes ship together with the code that needs them.
- **Production safety:** Render checks `/api/health` before switching traffic to a new version, so a broken build never replaces a working one.

---

## Deployment

**Live app:** https://ticket-bookingsystem-six.vercel.app · **API:** https://eventra-api-ol5w.onrender.com/api/health (free tier: the first request after a quiet period can take ~1 minute while the API wakes up)

The API and database run on **Render** (defined in [`render.yaml`](render.yaml)); the frontend runs on **Vercel** (configured by [`frontend/vercel.json`](frontend/vercel.json)).

**1. API + database on Render**
1. Render dashboard → **New → Blueprint** → connect this GitHub repository.
2. Render reads `render.yaml` and creates the `eventra-db` PostgreSQL database and the `eventra-api` web service. When prompted, enter:
   - `ADMIN_PASSWORD`: the password for the seeded admin account.
   - `CORS_ORIGIN`: your Vercel URL from step 2. You can enter `http://localhost:5173` for now and change it later.
3. On every start, `npm run start:prod` applies migrations, seeds the admin (and sample events if the database is empty), then starts the API.
4. Check it: `https://<your-service>.onrender.com/api/health` should return `{"status":"ok"}`.

**2. Frontend on Vercel**
1. Vercel → **Add New → Project** → import this repository.
2. Set **Root Directory** to `frontend`. Vercel detects Vite.
3. Deploy. `frontend/vercel.json` forwards every `/api/*` request to the Render API, so the browser only talks to the Vercel domain and no CORS setup is needed. If your Render URL differs, change the destination in `vercel.json`.
4. Optional: set `VITE_API_URL` = `https://<your-service>.onrender.com` to make the browser call Render directly instead. In that case, also set `CORS_ORIGIN` on `eventra-api` to the Vercel URL.

**Faster first loads.** Three things hide the free tier's cold start:
- [`.github/workflows/keep-alive.yml`](.github/workflows/keep-alive.yml) pings `/api/health` every 10 minutes, so the API rarely falls asleep. GitHub pauses scheduled workflows after 60 days without repository activity; re-enable it from the Actions tab.
- Opening any page sends one warm-up request to `/api/health`, so a sleeping API starts waking before the user submits a form.
- Login and register explain the wait ("Waking up the server…") if a request takes more than 4 seconds, and the logged-in pages are code-split with `React.lazy`, so the landing page downloads less JavaScript.

> Free-tier notes: a free Render web service sleeps after 15 minutes without traffic, so the first request can take up to about a minute. Render's free PostgreSQL expires after 30 days. For longer hosting, point `DATABASE_URL` at another PostgreSQL provider such as Neon.

---

## API reference

All endpoints except register, login and the event picture GET need `Authorization: Bearer <token>`. Errors always look like `{ "error": { "message": "...", "details": { "field": "reason" } } }`.

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ name, email, password }` → `201 { user, token }` |
| POST | `/api/auth/login` | Public | `{ email, password }` → `{ user, token }`. `429` after 5 failed attempts for the same account in 15 minutes |
| GET | `/api/events` | User | Upcoming events, soonest first |
| GET | `/api/events/search` | User | Query: `q`, `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` (all optional, combined with AND) |
| GET | `/api/events/:id` | User | One event |
| POST | `/api/events` | Admin | `{ code, name, venue, category, startsAt, price, seatsAvailable, description? }` |
| PUT | `/api/events/:id` | Admin | Partial update of any field except `seatsAvailable` |
| DELETE | `/api/events/:id` | Admin | `204`; `409` if the event has confirmed bookings |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }` → `201` booking |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` → updated event |
| GET | `/api/events/:id/image` | Public | The event picture (cached; events expose a versioned `imageUrl`) |
| PUT | `/api/events/:id/image` | Admin | `{ "image": "data:image/jpeg;base64,..." }` (JPEG, PNG or WebP, max 2 MB) → updated event |
| DELETE | `/api/events/:id/image` | Admin | Removes the picture → updated event |
| GET | `/api/bookings/me` | User | The caller's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | Owner only | Cancels the booking and returns its seats |

Status codes: `400` validation or business-rule violation · `401` missing or invalid token · `403` wrong role or not the owner · `404` not found (including malformed IDs) · `409` conflict (duplicate code, already cancelled, event has bookings) · `413` request body too large · `429` too many failed logins.

---

## Business rules and design decisions

| Rule | How it is enforced |
|---|---|
| **Unique event code** | Stored upper-case, so `rock-1` and `ROCK-1` clash. The service checks first, and a database `UNIQUE` index catches races (Prisma `P2002` → `409`). |
| **Ticket count** | Zod requires a whole number of at least 1. The service compares it with the seats available inside the transaction. Invalid requests leave seats untouched. |
| **No overselling** | Booking runs in a transaction that locks the event row with `SELECT … FOR UPDATE`, so concurrent bookings are handled one at a time. A test fires two bookings at once. |
| **No past events** | Booking is refused once `startsAt` has passed. Creating or updating an event with a past date is also rejected. |
| **Booking record** | Stores the user, event, tickets, `totalPrice` (price at booking time × tickets, as a `Decimal`, never recalculated), `bookedAt`, `status` and `cancelledAt`. |
| **Cancellation** | Only the owner can cancel (admins can't either), only before the event starts, and only once. The booking row is locked so seats are returned exactly once, even under concurrent requests. |

**Decisions where the brief left room**
- **Admins are created only by the seed script.** Anyone could pick "admin" at sign-up if registration accepted a role, so any `role` sent to register is ignored.
- **Event endpoints require login**, as the brief marks them "Protected". Visitors see the public landing page, and the events dashboard at `/events` asks them to log in.
- **Seats change only through bookings, cancellations and `add-seats`.** `PUT` rejects `seatsAvailable`, so the count can't drift from actual bookings.
- **Deleting an event with confirmed bookings is refused** (`409`), so customers never lose a booking without notice. Cancelled bookings are removed along with the event.
- **The event list and search return upcoming events only**, which includes sold-out ones so the UI can show them as sold out.
- **Money** is stored as PostgreSQL `DECIMAL` and shown in Indian rupees (₹). **Times** are stored in UTC and shown in the viewer's local time zone.
- **A malformed ID returns `404`, not `400`**, because it can never match a row.
- **The JWT is checked against the database on every request**, so a deleted user or a changed role takes effect immediately.
- **Login is rate limited per account.** After 5 failed attempts for the same email within 15 minutes (`LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_MINUTES`), further attempts get `429` with a `Retry-After` header and a message saying when to try again. Even the right password is refused during the block, so guessing stays slow. A successful login resets the counter. The key is the account rather than the IP address, because behind Vercel's proxy and Render's load balancer visitors can share IP addresses, and an IP limit could block real users. The trade-off is that someone could deliberately lock an account for 15 minutes. The counter lives in memory, which suits one API instance; several instances would need a shared store such as Redis.
- **Event pictures are stored in PostgreSQL** (`bytea`), not on the server's disk, because free hosts like Render wipe the disk on every deploy. The bytes are left out of every event query by default (Prisma `omit`) and served from their own URL. That URL changes when the picture changes, so browsers can cache it for a year. The picture URL is public so a plain `<img>` tag can load it; event pictures aren't sensitive.
- **Validation runs in both places.** The browser checks forms with Zod for instant feedback, and the API checks the same rules with Zod again, because a browser check can always be bypassed.

---

## Project structure

```
backend/
  prisma/schema.prisma, migrations/, seed.ts
  src/
    app.ts                   Express app factory (used by server.ts and the tests)
    container.ts             composition root: builds services and injects them into routers
    config/env.ts            typed environment configuration
    errors/AppError.ts       typed HTTP errors (400/401/403/404/409)
    middleware/              authenticate, requireRole, validate (zod), validId, errorHandler
    modules/
      auth/                  schemas → service → routes
      events/                schemas, serializer, service (CRUD, search, add seats), routes
      bookings/              schemas, serializer, service (book, list, cancel), routes (incl. POST /events/:id/book)
  tests/                     integration tests + helpers (DB reset, factories)
frontend/
  src/
    api/                     fetch client (token, errors, 401 → logout) + endpoint modules
    context/                 AuthProvider (session state) + useAuth
    hooks/                   useAsyncData (loading/error/reload, ignores stale responses), useZodForm, useToast
    lib/                     pure rules (canBook / canCancel), formatting, dates, category styles, tilt and mascot maths, motion
    content/landing.ts       landing page copy, kept apart from layout
    components/              Navbar, Reveal, TaglineReveal, TicketStack, Tilt, Mascot, EventCard, dialogs, ...
    pages/                   Landing, Login, Register, Events (dashboard), MyBookings, Legal (privacy/terms), NotFound
    index.css                design tokens, named text styles, buttons, motion
.github/workflows/ci.yml     CI pipeline
render.yaml                  Render blueprint (API + PostgreSQL)
docs/                        screenshots, TEST_REPORT.md, LANDING_PAGE.md (landing page plan)
prompts/                     AI chat history (see "My AI Usage")
```

Each backend module has the same layers. **Routes** only handle HTTP, **schemas** validate input, **services** hold the business rules, and **serializers** decide the JSON shape, for example turning `Decimal` prices into plain numbers.

**How the SOLID principles show up**

| Principle | Where |
|---|---|
| **Single responsibility** | Each module owns its own routes, validation, rules and response shape. Cross-cutting concerns (auth, validation, ID checks, errors) are small middleware. On the frontend, business rules are pure functions in `lib/eventRules.ts`, data loading lives in a hook, and components only render. |
| **Open/closed** | New error types extend `AppError` and need no change to the error handler. New endpoints compose the existing middleware (`requireAuth`, `requireRole`, `validate`, `validId`). |
| **Liskov substitution** | Every `AppError` subclass can be thrown anywhere and is handled the same way. |
| **Interface segregation** | Routers receive only the one service they use, not the whole container or the database. |
| **Dependency inversion** | `container.ts` is the only place that creates concrete dependencies. Services get `PrismaClient` and routers get services through their constructors or parameters, so `tests/composition.test.ts` can run the HTTP layer against fake services with no database. |

---

## My AI Usage

### Tools used
- **Claude Code** (Anthropic's agentic coding assistant), running in a cloud session with access to a terminal, the file system, PostgreSQL and a headless browser.

### How I used it
- **Clarifying requirements:** I gave Claude the assessment PDF and asked it to read it and ask me questions first. It raised 19 questions, for example how admins are created, whether to block deleting events that have bookings, whether `PUT` may change seats, and how to prevent overselling. I accepted its recommended defaults, which are listed under [design decisions](#business-rules-and-design-decisions).
- **Following TDD:** Claude wrote the failing tests for each feature first and committed them (RED), then the implementation (GREEN), then refactors (REFACTOR). Examples are the search query builder, the shared `validId` middleware and the price formatter.
- **Boilerplate:** project setup (Express, Prisma, Vite, Tailwind), the Prisma schema, the seed data and the README.
- **Debugging:** Claude fixed a Tailwind v4 build failure (`@apply` on custom classes needs `@utility`), a TypeScript `erasableSyntaxOnly` error, and test noise from dotenv's console logging.
- **End-to-end checks and screenshots:** Claude drove the running app with Playwright: registering, searching, booking, overbooking, cancelling, and the admin create, duplicate-code, edit, add-seats and delete flows. It also took the screenshots above. This run found a real bug ("Total spent: Free" on My Bookings), which was then fixed test-first.

Every commit where AI was used has a `Co-Authored-By` trailer for the AI. The complete, unedited chat history is in the [`prompts/`](prompts/) folder.

### Reflection
> _✍️ Write this part yourself, in your own words. The interviewers will ask about it. Points you could cover: what the AI sped up (setup, test cases, UI), which of its suggestions you questioned or changed, how the RED-first commits kept the AI's code honest, what you checked by hand (business rules, concurrency, security choices such as no self-assigned admin role), and what you would do differently._
