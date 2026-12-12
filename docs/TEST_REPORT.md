# Test Report

Generated on 2026-12-12 by running the suites locally against PostgreSQL 16.

| Suite | Tool | Result | Line coverage |
|---|---|---|---|
| Backend (API, integration tests on a real PostgreSQL test DB) | Jest + Supertest | **106 / 106 passed** (10 suites) | 98.23% |
| Frontend (components, pages, logic) | Vitest + React Testing Library | **61 / 61 passed** (16 files) | 84.43% |

These are the same commands the CI pipeline runs on every push. To regenerate:

```bash
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

JUnit XML is also written to `backend/reports/junit.xml` and `frontend/reports/junit.xml` (git-ignored).

## Backend: `npm run test:coverage`

```text
PASS tests/auth.test.ts
  POST /api/auth/register
    ✓ creates a user and returns a token without exposing the password (208 ms)
    ✓ stores a hashed password, never the plain text (96 ms)
    ✓ normalises the email to lower case (97 ms)
    ✓ ignores any attempt to self-register as an admin (81 ms)
    ✓ rejects a duplicate email with 409 (104 ms)
    ✓ rejects missing name with 400 (13 ms)
    ✓ rejects invalid email with 400 (11 ms)
    ✓ rejects short password with 400 (15 ms)
  POST /api/auth/login
    ✓ returns a signed JWT carrying the user id and role (178 ms)
    ✓ accepts the email in any letter case (178 ms)
    ✓ rejects a wrong password with 401 (165 ms)
    ✓ rejects an unknown email with the same 401 message (101 ms)
    ✓ rejects a missing password with 400 (95 ms)
PASS tests/events.test.ts
  authentication on event routes
    ✓ rejects requests without a token (68 ms)
    ✓ rejects an invalid token (15 ms)
    ✓ rejects a token for a user that no longer exists (24 ms)
  POST /api/events
    ✓ lets an admin create an event (26 ms)
    ✓ forbids non-admin users (18 ms)
    ✓ rejects a duplicate event code, ignoring letter case (27 ms)
    ✓ rejects missing name with 400 (24 ms)
    ✓ rejects blank venue with 400 (19 ms)
    ✓ rejects unknown category with 400 (18 ms)
    ✓ rejects invalid date with 400 (20 ms)
    ✓ rejects date in the past with 400 (23 ms)
    ✓ rejects negative price with 400 (19 ms)
    ✓ rejects fractional seats with 400 (21 ms)
    ✓ rejects negative seats with 400 (20 ms)
    ✓ rejects code with spaces with 400 (22 ms)
  GET /api/events
    ✓ lists only upcoming events, soonest first (24 ms)
    ✓ includes sold-out upcoming events so the UI can show them as sold out (27 ms)
  GET /api/events/:id
    ✓ returns one event (22 ms)
    ✓ returns 404 for an unknown or malformed id (22 ms)
  PUT /api/events/:id
    ✓ lets an admin update some fields and leaves the rest unchanged (25 ms)
    ✓ allows keeping the same code (27 ms)
    ✓ rejects changing the code to another event's code (27 ms)
    ✓ does not allow seats to be edited directly (use add-seats) (22 ms)
    ✓ rejects an empty update (22 ms)
    ✓ forbids non-admin users (21 ms)
    ✓ returns 404 for an unknown event (25 ms)
  DELETE /api/events/:id
    ✓ lets an admin delete an event (31 ms)
    ✓ forbids non-admin users (27 ms)
    ✓ returns 404 for an unknown event (25 ms)
    ✓ refuses to delete an event that has confirmed bookings (31 ms)
    ✓ deletes an event whose bookings were all cancelled, along with those bookings (34 ms)
PASS tests/my-bookings.test.ts
  GET /api/bookings/me
    ✓ returns only the logged-in user's bookings, newest first (120 ms)
    ✓ keeps the total price from booking time even if the event price changes later (35 ms)
    ✓ includes cancelled bookings with their status (46 ms)
    ✓ returns an empty list for a user without bookings (27 ms)
    ✓ requires authentication (21 ms)
  POST /api/bookings/:id/cancel
    ✓ cancels the booking and returns its tickets to the event (41 ms)
    ✓ does not allow a booking to be cancelled twice (49 ms)
    ✓ returns seats only once when two cancellations arrive together (48 ms)
    ✓ forbids cancelling someone else's booking (37 ms)
    ✓ forbids even an admin from cancelling another user’s booking (36 ms)
    ✓ refuses to cancel once the event has started (44 ms)
    ✓ returns 404 for an unknown or malformed booking id (25 ms)
    ✓ requires authentication (16 ms)
PASS tests/booking.test.ts
  POST /api/events/:id/book
    ✓ books tickets, stores the booking and decreases seats available (156 ms)
    ✓ allows booking every remaining seat (38 ms)
    ✓ rejects zero tickets with 400 and leaves seats unchanged (22 ms)
    ✓ rejects negative tickets with 400 and leaves seats unchanged (22 ms)
    ✓ rejects fractional tickets with 400 and leaves seats unchanged (21 ms)
    ✓ rejects tickets as a string with 400 and leaves seats unchanged (22 ms)
    ✓ rejects missing tickets with 400 and leaves seats unchanged (30 ms)
    ✓ rejects more tickets than seats available with a clear message (26 ms)
    ✓ rejects booking a sold-out event (28 ms)
    ✓ rejects booking an event that has already started (25 ms)
    ✓ returns 404 for an unknown event (25 ms)
    ✓ requires authentication (18 ms)
    ✓ never oversells when requests arrive at the same time (40 ms)
  POST /api/events/:id/add-seats
    ✓ lets an admin add seats (33 ms)
    ✓ forbids non-admin users (21 ms)
    ✓ rejects zero seats with 400 (19 ms)
    ✓ rejects negative seats with 400 (26 ms)
    ✓ rejects fractional seats with 400 (20 ms)
    ✓ rejects missing seats with 400 (20 ms)
    ✓ returns 404 for an unknown event (19 ms)
PASS tests/seed.test.ts
  seed
    ✓ creates the admin account and the sample events (234 ms)
    ✓ can run again on every start without duplicating or resetting data (169 ms)
    ✓ does not bring back sample events that an admin deleted (177 ms)
PASS tests/events-search.test.ts
  GET /api/events/search
    ✓ requires authentication (3 ms)
    ✓ returns all upcoming events when no filters are given (8 ms)
    ✓ matches part of the name, ignoring case, and skips past events (7 ms)
    ✓ filters by venue (5 ms)
    ✓ filters by category, ignoring case (7 ms)
    ✓ filters by date range (inclusive) (5 ms)
    ✓ filters by price range (inclusive) (6 ms)
    ✓ matches free text "q" against name or venue (5 ms)
    ✓ combines filters (5 ms)
    ✓ returns an empty list when nothing matches (5 ms)
    ✓ rejects unknown category with 400 (3 ms)
    ✓ rejects non-numeric price with 400 (3 ms)
    ✓ rejects min price above max price with 400 (4 ms)
    ✓ rejects invalid date with 400 (3 ms)
    ✓ rejects from after to with 400 (3 ms)
PASS tests/error-handler.test.ts
  error handling
    ✓ answers malformed JSON with a 400 (8 ms)
    ✓ hides the details of unexpected errors behind a generic 500 (5 ms)
PASS tests/composition.test.ts
  createApp with injected dependencies
    ✓ delegates GET /api/events to the event service (10 ms)
    ✓ passes the authenticated user to the booking service (4 ms)
    ✓ still applies role checks in front of the services (4 ms)
PASS tests/cors.test.ts
  parseOrigins
    ✓ splits a comma-separated list and trims spaces and trailing slashes
    ✓ falls back to the local dev server when unset (1 ms)
  CORS
    ✓ allows the configured frontend origin (4 ms)
    ✓ does not allow other origins (2 ms)
PASS tests/health.test.ts
  GET /api/health
    ✓ reports that the API is up (7 ms)
    ✓ returns a JSON 404 for unknown routes (5 ms)
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   97.09 |    85.26 |   98.71 |   98.23 |                   
 src                    |     100 |      100 |     100 |     100 |                   
  app.ts                |     100 |      100 |     100 |     100 |                   
  container.ts          |     100 |      100 |     100 |     100 |                   
 src/config             |    90.9 |       70 |     100 |     100 |                   
  env.ts                |    90.9 |       70 |     100 |     100 | 8,25-26           
 src/errors             |     100 |    66.66 |     100 |     100 |                   
  AppError.ts           |     100 |    66.66 |     100 |     100 | 35                
 src/lib                |     100 |      100 |     100 |     100 |                   
  prisma.ts             |     100 |      100 |     100 |     100 |                   
  tokens.ts             |     100 |      100 |     100 |     100 |                   
 src/middleware         |   98.41 |     91.3 |     100 |     100 |                   
  auth.ts               |      96 |     87.5 |     100 |     100 | 47                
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
 src/modules/events     |   92.55 |       75 |   96.66 |   94.11 |                   
  event.routes.ts       |     100 |      100 |     100 |     100 |                   
  event.schemas.ts      |     100 |      100 |     100 |     100 |                   
  event.serializer.ts   |     100 |      100 |     100 |     100 |                   
  event.service.ts      |   84.44 |    66.66 |   92.85 |   86.84 | 9,54-55,65-66     
------------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 97.09% ( 301/310 )
Branches     : 85.26% ( 81/95 )
Functions    : 98.71% ( 77/78 )
Lines        : 98.23% ( 278/283 )
================================================================================
Test Suites: 10 passed, 10 total
Tests:       106 passed, 106 total
Snapshots:   0 total
Time:        7.739 s, estimated 9 s
Ran all test suites.
```

## Frontend: `npm run test:coverage`

```text
 RUN  v5.1.2 /home/user/eventra/frontend
      Coverage enabled with v8
 ✓ src/pages/EventsPage.test.tsx (6 tests) 449ms
 ✓ src/pages/RegisterPage.test.tsx (2 tests) 571ms
   ✓ RegisterPage (2)
     ✓ creates an account and logs the user in 355ms
 ✓ src/components/EventFormDialog.test.tsx (4 tests) 821ms
   ✓ EventFormDialog (4)
     ✓ creates an event from the form 386ms
 ✓ src/pages/LoginPage.test.tsx (2 tests) 393ms
 ✓ src/components/SearchFilters.test.tsx (3 tests) 358ms
 ✓ src/components/BookTicketsDialog.test.tsx (5 tests) 289ms
 ✓ src/hooks/useAsyncData.test.ts (5 tests) 248ms
 ✓ src/pages/MyBookingsPage.test.tsx (4 tests) 180ms
 ✓ src/components/AddSeatsDialog.test.tsx (2 tests) 193ms
 ✓ src/components/ProtectedRoute.test.tsx (2 tests) 35ms
 ✓ src/components/BookingCard.test.tsx (4 tests) 131ms
 ✓ src/components/EventCard.test.tsx (6 tests) 194ms
 ✓ src/api/client.test.ts (6 tests) 18ms
 ✓ src/api/events.test.ts (3 tests) 6ms
 ✓ src/lib/format.test.ts (3 tests) 6ms
 ✓ src/lib/eventRules.test.ts (4 tests) 5ms
 Test Files  16 passed (16)
      Tests  61 passed (61)
   Start at  12:10:20
   Duration  6.11s (environment 49%, tests 27%, setup 15%, import 4%, worker 4%, transform 1%)
Environment  jsdom was created 16 times · 7.02s total, 49% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
JUNIT report written to /home/user/eventra/frontend/reports/junit.xml
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   82.53 |    84.76 |   75.81 |   84.43 |                   
 src               |      25 |        0 |       0 |      25 |                   
  App.tsx          |       0 |        0 |       0 |       0 | 14-19             
 src/api           |   79.03 |    91.66 |      25 |   82.97 |                   
  auth.ts          |      50 |      100 |       0 |      50 | 5,8               
  bookings.ts      |      50 |      100 |       0 |      60 | 5,10              
  client.ts        |   96.15 |    94.44 |      75 |     100 | 54                
  events.ts        |   73.07 |    88.88 |   14.28 |   76.47 | 19-20,26,31       
 src/components    |   83.24 |    85.62 |   80.64 |   85.81 |                   
  ...atsDialog.tsx |    87.5 |    86.66 |     100 |   93.33 | 29                
  AppLayout.tsx    |       0 |      100 |       0 |       0 | 6                 
  ...etsDialog.tsx |    92.3 |    89.47 |   85.71 |   95.45 | 61                
  BookingCard.tsx  |     100 |    93.33 |     100 |     100 | 47                
  ...irmDialog.tsx |   77.77 |       80 |     100 |   77.77 | 24-25             
  EventCard.tsx    |     100 |    93.75 |     100 |     100 | 18                
  ...ormDialog.tsx |   94.11 |    94.73 |     100 |     100 | 46,50-52          
  Modal.tsx        |     100 |       50 |     100 |     100 | 14                
  Navbar.tsx       |       0 |        0 |       0 |       0 | 4-16              
  ...chFilters.tsx |    91.3 |       75 |     100 |   89.47 | 26-27             
  Toast.tsx        |       0 |        0 |       0 |       0 | 12-25             
 src/context       |   82.75 |    66.66 |      90 |   84.61 |                   
  AuthContext.tsx  |   83.33 |       75 |   88.88 |   81.81 | 14,29-31          
  auth-context.ts  |      80 |       50 |     100 |     100 | 17                
 src/hooks         |     100 |    94.11 |     100 |     100 |                   
  useAsyncData.ts  |     100 |    93.33 |     100 |     100 | 48                
 src/pages         |   78.64 |    77.94 |    75.6 |   79.31 |                   
  EventsPage.tsx   |   53.84 |    68.57 |   52.63 |      50 | 79-81,102-139     
  ...kingsPage.tsx |    91.3 |    84.21 |    92.3 |   94.73 | 89                
  RegisterPage.tsx |    90.9 |     87.5 |     100 |   94.11 | 26                
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 82.53% ( 345/418 )
Branches     : 84.76% ( 256/302 )
Functions    : 75.81% ( 116/153 )
Lines        : 84.43% ( 293/347 )
================================================================================
```
