# Test Report

Generated on 2026-12-12 by running the suites locally against PostgreSQL 16.

| Suite | Tool | Result | Line coverage |
|---|---|---|---|
| Backend (API, integration tests on a real PostgreSQL test DB) | Jest + Supertest | **103 / 103 passed** (9 suites) | 98.23% |
| Frontend (components, pages, logic) | Vitest + React Testing Library | **56 / 56 passed** (15 files) | 84.2% |

To regenerate:

```bash
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

JUnit XML is also written to `backend/reports/junit.xml` and `frontend/reports/junit.xml` (git-ignored).

## Backend: `npm run test:coverage`

```text
PASS tests/auth.test.ts
  POST /api/auth/register
    ✓ creates a user and returns a token without exposing the password (155 ms)
    ✓ stores a hashed password, never the plain text (79 ms)
    ✓ normalises the email to lower case (78 ms)
    ✓ ignores any attempt to self-register as an admin (76 ms)
    ✓ rejects a duplicate email with 409 (81 ms)
    ✓ rejects missing name with 400 (9 ms)
    ✓ rejects invalid email with 400 (8 ms)
    ✓ rejects short password with 400 (8 ms)
  POST /api/auth/login
    ✓ returns a signed JWT carrying the user id and role (151 ms)
    ✓ accepts the email in any letter case (147 ms)
    ✓ rejects a wrong password with 401 (153 ms)
    ✓ rejects an unknown email with the same 401 message (81 ms)
    ✓ rejects a missing password with 400 (80 ms)
PASS tests/seed.test.ts
  seed
    ✓ creates the admin account and the sample events (190 ms)
    ✓ can run again on every start without duplicating or resetting data (154 ms)
    ✓ does not bring back sample events that an admin deleted (145 ms)
PASS tests/events.test.ts
  authentication on event routes
    ✓ rejects requests without a token (58 ms)
    ✓ rejects an invalid token (11 ms)
    ✓ rejects a token for a user that no longer exists (13 ms)
  POST /api/events
    ✓ lets an admin create an event (16 ms)
    ✓ forbids non-admin users (10 ms)
    ✓ rejects a duplicate event code, ignoring letter case (17 ms)
    ✓ rejects missing name with 400 (11 ms)
    ✓ rejects blank venue with 400 (13 ms)
    ✓ rejects unknown category with 400 (12 ms)
    ✓ rejects invalid date with 400 (11 ms)
    ✓ rejects date in the past with 400 (17 ms)
    ✓ rejects negative price with 400 (13 ms)
    ✓ rejects fractional seats with 400 (11 ms)
    ✓ rejects negative seats with 400 (13 ms)
    ✓ rejects code with spaces with 400 (14 ms)
  GET /api/events
    ✓ lists only upcoming events, soonest first (17 ms)
    ✓ includes sold-out upcoming events so the UI can show them as sold out (15 ms)
  GET /api/events/:id
    ✓ returns one event (12 ms)
    ✓ returns 404 for an unknown or malformed id (14 ms)
  PUT /api/events/:id
    ✓ lets an admin update some fields and leaves the rest unchanged (15 ms)
    ✓ allows keeping the same code (16 ms)
    ✓ rejects changing the code to another event's code (16 ms)
    ✓ does not allow seats to be edited directly (use add-seats) (15 ms)
    ✓ rejects an empty update (14 ms)
    ✓ forbids non-admin users (14 ms)
    ✓ returns 404 for an unknown event (11 ms)
  DELETE /api/events/:id
    ✓ lets an admin delete an event (18 ms)
    ✓ forbids non-admin users (13 ms)
    ✓ returns 404 for an unknown event (11 ms)
    ✓ refuses to delete an event that has confirmed bookings (18 ms)
    ✓ deletes an event whose bookings were all cancelled, along with those bookings (18 ms)
PASS tests/my-bookings.test.ts
  GET /api/bookings/me
    ✓ returns only the logged-in user's bookings, newest first (88 ms)
    ✓ keeps the total price from booking time even if the event price changes later (22 ms)
    ✓ includes cancelled bookings with their status (28 ms)
    ✓ returns an empty list for a user without bookings (11 ms)
    ✓ requires authentication (13 ms)
  POST /api/bookings/:id/cancel
    ✓ cancels the booking and returns its tickets to the event (26 ms)
    ✓ does not allow a booking to be cancelled twice (28 ms)
    ✓ returns seats only once when two cancellations arrive together (32 ms)
    ✓ forbids cancelling someone else's booking (24 ms)
    ✓ forbids even an admin from cancelling another user’s booking (22 ms)
    ✓ refuses to cancel once the event has started (24 ms)
    ✓ returns 404 for an unknown or malformed booking id (15 ms)
    ✓ requires authentication (9 ms)
PASS tests/booking.test.ts
  POST /api/events/:id/book
    ✓ books tickets, stores the booking and decreases seats available (71 ms)
    ✓ allows booking every remaining seat (16 ms)
    ✓ rejects zero tickets with 400 and leaves seats unchanged (31 ms)
    ✓ rejects negative tickets with 400 and leaves seats unchanged (25 ms)
    ✓ rejects fractional tickets with 400 and leaves seats unchanged (13 ms)
    ✓ rejects tickets as a string with 400 and leaves seats unchanged (12 ms)
    ✓ rejects missing tickets with 400 and leaves seats unchanged (11 ms)
    ✓ rejects more tickets than seats available with a clear message (12 ms)
    ✓ rejects booking a sold-out event (12 ms)
    ✓ rejects booking an event that has already started (16 ms)
    ✓ returns 404 for an unknown event (12 ms)
    ✓ requires authentication (9 ms)
    ✓ never oversells when requests arrive at the same time (21 ms)
  POST /api/events/:id/add-seats
    ✓ lets an admin add seats (15 ms)
    ✓ forbids non-admin users (11 ms)
    ✓ rejects zero seats with 400 (10 ms)
    ✓ rejects negative seats with 400 (9 ms)
    ✓ rejects fractional seats with 400 (9 ms)
    ✓ rejects missing seats with 400 (10 ms)
    ✓ returns 404 for an unknown event (9 ms)
PASS tests/events-search.test.ts
  GET /api/events/search
    ✓ requires authentication (3 ms)
    ✓ returns all upcoming events when no filters are given (5 ms)
    ✓ matches part of the name, ignoring case, and skips past events (3 ms)
    ✓ filters by venue (3 ms)
    ✓ filters by category, ignoring case (4 ms)
    ✓ filters by date range (inclusive) (3 ms)
    ✓ filters by price range (inclusive) (3 ms)
    ✓ matches free text "q" against name or venue (7 ms)
    ✓ combines filters (3 ms)
    ✓ returns an empty list when nothing matches (3 ms)
    ✓ rejects unknown category with 400 (2 ms)
    ✓ rejects non-numeric price with 400 (2 ms)
    ✓ rejects min price above max price with 400 (1 ms)
    ✓ rejects invalid date with 400 (2 ms)
    ✓ rejects from after to with 400 (2 ms)
PASS tests/error-handler.test.ts
  error handling
    ✓ answers malformed JSON with a 400 (9 ms)
    ✓ hides the details of unexpected errors behind a generic 500 (4 ms)
PASS tests/health.test.ts
  GET /api/health
    ✓ reports that the API is up (5 ms)
    ✓ returns a JSON 404 for unknown routes (2 ms)
PASS tests/cors.test.ts
  parseOrigins
    ✓ splits a comma-separated list and trims spaces and trailing slashes (1 ms)
    ✓ falls back to the local dev server when unset
  CORS
    ✓ allows the configured frontend origin (5 ms)
    ✓ does not allow other origins (3 ms)
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   97.41 |    86.17 |   98.68 |   98.23 |                   
 src                    |     100 |      100 |     100 |     100 |                   
  app.ts                |     100 |      100 |     100 |     100 |                   
 src/config             |    90.9 |       70 |     100 |     100 |                   
  env.ts                |    90.9 |       70 |     100 |     100 | 8,25-26           
 src/errors             |     100 |    66.66 |     100 |     100 |                   
  AppError.ts           |     100 |    66.66 |     100 |     100 | 35                
 src/lib                |     100 |      100 |     100 |     100 |                   
  prisma.ts             |     100 |      100 |     100 |     100 |                   
  tokens.ts             |     100 |      100 |     100 |     100 |                   
 src/middleware         |     100 |    95.65 |     100 |     100 |                   
  auth.ts               |     100 |      100 |     100 |     100 |                   
  errorHandler.ts       |     100 |      100 |     100 |     100 |                   
  validId.ts            |     100 |      100 |     100 |     100 |                   
  validate.ts           |     100 |    88.88 |     100 |     100 | 20                
 src/modules/auth       |     100 |      100 |     100 |     100 |                   
  auth.routes.ts        |     100 |      100 |     100 |     100 |                   
  auth.schemas.ts       |     100 |      100 |     100 |     100 |                   
  auth.service.ts       |     100 |      100 |     100 |     100 |                   
 src/modules/bookings   |     100 |      100 |     100 |     100 |                   
  booking.routes.ts     |     100 |      100 |     100 |     100 |                   
  booking.schemas.ts    |     100 |      100 |     100 |     100 |                   
  booking.serializer.ts |     100 |      100 |     100 |     100 |                   
  booking.service.ts    |     100 |      100 |     100 |     100 |                   
 src/modules/events     |   93.06 |       75 |   96.77 |   94.56 |                   
  event.routes.ts       |     100 |      100 |     100 |     100 |                   
  event.schemas.ts      |     100 |      100 |     100 |     100 |                   
  event.serializer.ts   |     100 |      100 |     100 |     100 |                   
  event.service.ts      |   84.44 |    66.66 |   92.85 |   86.84 | 9,54-55,65-66     
------------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 97.41% ( 301/309 )
Branches     : 86.17% ( 81/94 )
Functions    : 98.68% ( 75/76 )
Lines        : 98.23% ( 278/283 )
================================================================================
Test Suites: 9 passed, 9 total
Tests:       103 passed, 103 total
Snapshots:   0 total
Time:        5.327 s
Ran all test suites.
```

## Frontend: `npm run test:coverage`

```text
 RUN  v5.1.2 /home/user/eventra/frontend
      Coverage enabled with v8
 ✓ src/pages/EventsPage.test.tsx (6 tests) 338ms
 ✓ src/pages/RegisterPage.test.tsx (2 tests) 458ms
 ✓ src/components/EventFormDialog.test.tsx (4 tests) 600ms
 ✓ src/components/SearchFilters.test.tsx (3 tests) 278ms
 ✓ src/pages/LoginPage.test.tsx (2 tests) 335ms
 ✓ src/components/BookTicketsDialog.test.tsx (5 tests) 235ms
 ✓ src/components/AddSeatsDialog.test.tsx (2 tests) 199ms
 ✓ src/pages/MyBookingsPage.test.tsx (4 tests) 138ms
 ✓ src/components/BookingCard.test.tsx (4 tests) 107ms
 ✓ src/api/client.test.ts (6 tests) 12ms
 ✓ src/components/ProtectedRoute.test.tsx (2 tests) 29ms
 ✓ src/components/EventCard.test.tsx (6 tests) 162ms
 ✓ src/api/events.test.ts (3 tests) 5ms
 ✓ src/lib/format.test.ts (3 tests) 5ms
 ✓ src/lib/eventRules.test.ts (4 tests) 4ms
 Test Files  15 passed (15)
      Tests  56 passed (56)
   Start at  09:49:26
   Duration  4.31s (environment 48%, tests 27%, setup 14%, import 5%, worker 4%, transform 2%)
Environment  jsdom was created 15 times · 5.10s total, 48% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
JUNIT report written to /home/user/eventra/frontend/reports/junit.xml
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   82.21 |    82.98 |   74.82 |   84.24 |                   
 src               |      25 |        0 |       0 |      25 |                   
  App.tsx          |       0 |        0 |       0 |       0 | 13-18             
 src/api           |   79.03 |    91.66 |      25 |   82.97 |                   
  auth.ts          |      50 |      100 |       0 |      50 | 5,8               
  bookings.ts      |      50 |      100 |       0 |      60 | 5,10              
  client.ts        |   96.15 |    94.44 |      75 |     100 | 53                
  events.ts        |   73.07 |    88.88 |   14.28 |   76.47 | 19-20,26,31       
 src/components    |    83.6 |     85.8 |   81.25 |   86.18 |                   
  ...atsDialog.tsx |    87.5 |    86.66 |     100 |   93.33 | 29                
  AppLayout.tsx    |       0 |      100 |       0 |       0 | 6                 
  ...etsDialog.tsx |    92.3 |    89.47 |   85.71 |   95.45 | 61                
  BookingCard.tsx  |     100 |    93.33 |     100 |     100 | 46                
  ...irmDialog.tsx |   77.77 |       80 |     100 |   77.77 | 24-25             
  EventCard.tsx    |     100 |    93.75 |     100 |     100 | 17                
  ...ormDialog.tsx |   94.11 |    94.73 |     100 |     100 | 46,50-52          
  Modal.tsx        |     100 |       50 |     100 |     100 | 14                
  Navbar.tsx       |       0 |        0 |       0 |       0 | 4-16              
  ...chFilters.tsx |    91.3 |       75 |     100 |   89.47 | 26-27             
  Toast.tsx        |   21.42 |    28.57 |   22.22 |      30 | 14-27             
 src/context       |   82.75 |    66.66 |      90 |   84.61 |                   
  AuthContext.tsx  |   82.75 |    66.66 |      90 |   84.61 | 23,38-40          
 src/pages         |    80.5 |    72.46 |   77.27 |   81.55 |                   
  EventsPage.tsx   |   60.86 |    61.11 |      55 |      60 | 92-94,115-152     
  ...kingsPage.tsx |   90.32 |    78.94 |   93.33 |   92.59 | 23,102            
  RegisterPage.tsx |    90.9 |     87.5 |     100 |   94.11 | 26                
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 82.21% ( 342/416 )
Branches     : 82.98% ( 239/288 )
Functions    : 74.82% ( 110/147 )
Lines        : 84.24% ( 294/349 )
================================================================================
```
