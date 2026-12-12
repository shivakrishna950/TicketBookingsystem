# Test Report

Generated on 2026-12-12 by running the suites locally against PostgreSQL 16.

| Suite | Tool | Result | Line coverage |
|---|---|---|---|
| Backend (API, integration tests on a real PostgreSQL test DB) | Jest + Supertest | **96 / 96 passed** (7 suites) | 98.2% |
| Frontend (components, pages, logic) | Vitest + React Testing Library | **56 / 56 passed** (15 files) | 84.2% |

To regenerate:

```bash
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

JUnit XML is also written to `backend/reports/junit.xml` and `frontend/reports/junit.xml` (git-ignored).

## Backend: `npm run test:coverage`

```text
PASS tests/error-handler.test.ts
  error handling
    ✓ answers malformed JSON with a 400 (35 ms)
    ✓ hides the details of unexpected errors behind a generic 500 (9 ms)
PASS tests/auth.test.ts
  POST /api/auth/register
    ✓ creates a user and returns a token without exposing the password (137 ms)
    ✓ stores a hashed password, never the plain text (78 ms)
    ✓ normalises the email to lower case (76 ms)
    ✓ ignores any attempt to self-register as an admin (76 ms)
    ✓ rejects a duplicate email with 409 (83 ms)
    ✓ rejects missing name with 400 (9 ms)
    ✓ rejects invalid email with 400 (8 ms)
    ✓ rejects short password with 400 (8 ms)
  POST /api/auth/login
    ✓ returns a signed JWT carrying the user id and role (149 ms)
    ✓ accepts the email in any letter case (153 ms)
    ✓ rejects a wrong password with 401 (149 ms)
    ✓ rejects an unknown email with the same 401 message (75 ms)
    ✓ rejects a missing password with 400 (72 ms)
PASS tests/events.test.ts
  authentication on event routes
    ✓ rejects requests without a token (51 ms)
    ✓ rejects an invalid token (9 ms)
    ✓ rejects a token for a user that no longer exists (10 ms)
  POST /api/events
    ✓ lets an admin create an event (13 ms)
    ✓ forbids non-admin users (8 ms)
    ✓ rejects a duplicate event code, ignoring letter case (14 ms)
    ✓ rejects missing name with 400 (9 ms)
    ✓ rejects blank venue with 400 (11 ms)
    ✓ rejects unknown category with 400 (9 ms)
    ✓ rejects invalid date with 400 (11 ms)
    ✓ rejects date in the past with 400 (10 ms)
    ✓ rejects negative price with 400 (8 ms)
    ✓ rejects fractional seats with 400 (9 ms)
    ✓ rejects negative seats with 400 (9 ms)
    ✓ rejects code with spaces with 400 (9 ms)
  GET /api/events
    ✓ lists only upcoming events, soonest first (12 ms)
    ✓ includes sold-out upcoming events so the UI can show them as sold out (10 ms)
  GET /api/events/:id
    ✓ returns one event (11 ms)
    ✓ returns 404 for an unknown or malformed id (13 ms)
  PUT /api/events/:id
    ✓ lets an admin update some fields and leaves the rest unchanged (12 ms)
    ✓ allows keeping the same code (14 ms)
    ✓ rejects changing the code to another event's code (12 ms)
    ✓ does not allow seats to be edited directly (use add-seats) (12 ms)
    ✓ rejects an empty update (10 ms)
    ✓ forbids non-admin users (10 ms)
    ✓ returns 404 for an unknown event (10 ms)
  DELETE /api/events/:id
    ✓ lets an admin delete an event (17 ms)
    ✓ forbids non-admin users (11 ms)
    ✓ returns 404 for an unknown event (10 ms)
    ✓ refuses to delete an event that has confirmed bookings (25 ms)
    ✓ deletes an event whose bookings were all cancelled, along with those bookings (17 ms)
PASS tests/my-bookings.test.ts
  GET /api/bookings/me
    ✓ returns only the logged-in user's bookings, newest first (85 ms)
    ✓ keeps the total price from booking time even if the event price changes later (41 ms)
    ✓ includes cancelled bookings with their status (60 ms)
    ✓ returns an empty list for a user without bookings (28 ms)
    ✓ requires authentication (26 ms)
  POST /api/bookings/:id/cancel
    ✓ cancels the booking and returns its tickets to the event (22 ms)
    ✓ does not allow a booking to be cancelled twice (25 ms)
    ✓ returns seats only once when two cancellations arrive together (28 ms)
    ✓ forbids cancelling someone else's booking (20 ms)
    ✓ forbids even an admin from cancelling another user’s booking (20 ms)
    ✓ refuses to cancel once the event has started (21 ms)
    ✓ returns 404 for an unknown or malformed booking id (14 ms)
    ✓ requires authentication (12 ms)
PASS tests/booking.test.ts
  POST /api/events/:id/book
    ✓ books tickets, stores the booking and decreases seats available (68 ms)
    ✓ allows booking every remaining seat (16 ms)
    ✓ rejects zero tickets with 400 and leaves seats unchanged (14 ms)
    ✓ rejects negative tickets with 400 and leaves seats unchanged (13 ms)
    ✓ rejects fractional tickets with 400 and leaves seats unchanged (14 ms)
    ✓ rejects tickets as a string with 400 and leaves seats unchanged (13 ms)
    ✓ rejects missing tickets with 400 and leaves seats unchanged (19 ms)
    ✓ rejects more tickets than seats available with a clear message (14 ms)
    ✓ rejects booking a sold-out event (13 ms)
    ✓ rejects booking an event that has already started (16 ms)
    ✓ returns 404 for an unknown event (12 ms)
    ✓ requires authentication (11 ms)
    ✓ never oversells when requests arrive at the same time (23 ms)
  POST /api/events/:id/add-seats
    ✓ lets an admin add seats (19 ms)
    ✓ forbids non-admin users (13 ms)
    ✓ rejects zero seats with 400 (12 ms)
    ✓ rejects negative seats with 400 (13 ms)
    ✓ rejects fractional seats with 400 (12 ms)
    ✓ rejects missing seats with 400 (12 ms)
    ✓ returns 404 for an unknown event (11 ms)
PASS tests/events-search.test.ts
  GET /api/events/search
    ✓ requires authentication (2 ms)
    ✓ returns all upcoming events when no filters are given (6 ms)
    ✓ matches part of the name, ignoring case, and skips past events (4 ms)
    ✓ filters by venue (3 ms)
    ✓ filters by category, ignoring case (3 ms)
    ✓ filters by date range (inclusive) (3 ms)
    ✓ filters by price range (inclusive) (7 ms)
    ✓ matches free text "q" against name or venue (3 ms)
    ✓ combines filters (4 ms)
    ✓ returns an empty list when nothing matches (3 ms)
    ✓ rejects unknown category with 400 (2 ms)
    ✓ rejects non-numeric price with 400 (2 ms)
    ✓ rejects min price above max price with 400 (2 ms)
    ✓ rejects invalid date with 400 (2 ms)
    ✓ rejects from after to with 400 (2 ms)
PASS tests/health.test.ts
  GET /api/health
    ✓ reports that the API is up (3 ms)
    ✓ returns a JSON 404 for unknown routes (3 ms)
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   97.37 |    84.78 |   98.64 |    98.2 |                   
 src                    |     100 |      100 |     100 |     100 |                   
  app.ts                |     100 |      100 |     100 |     100 |                   
 src/config             |   85.71 |       50 |     100 |     100 |                   
  env.ts                |   85.71 |       50 |     100 |     100 | 8-18              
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
Statements   : 97.37% ( 297/305 )
Branches     : 84.78% ( 78/92 )
Functions    : 98.64% ( 73/74 )
Lines        : 98.2% ( 274/279 )
================================================================================
Test Suites: 7 passed, 7 total
Tests:       96 passed, 96 total
Snapshots:   0 total
Time:        5.021 s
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
