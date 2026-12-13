# Test Report

Generated on 2026-12-13 by running the suites locally against PostgreSQL 16.

| Suite | Tool | Result | Line coverage |
|---|---|---|---|
| Backend (API, integration tests on a real PostgreSQL test DB) | Jest + Supertest | **130 / 130 passed** (13 suites) | 98.03% |
| Frontend (components, pages, logic) | Vitest + React Testing Library | **125 / 125 passed** (30 files) | 88.32% |

These are the same commands the CI pipeline runs on every push. To regenerate:

```bash
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

JUnit XML is also written to `backend/reports/junit.xml` and `frontend/reports/junit.xml` (git-ignored).

## Backend: `npm run test:coverage`

```text
PASS tests/login-rate-limit.test.ts (5.314 s)
  login rate limiting
    ✓ blocks an account after too many failed attempts, even with the right password (532 ms)
    ✓ counts attempts per account, so other accounts can still log in (389 ms)
    ✓ treats the email case-insensitively (387 ms)
    ✓ does not count successful logins and resets the counter after one (700 ms)
    ✓ does not limit registration (462 ms)

PASS tests/auth.test.ts
  POST /api/auth/register
    ✓ creates a user and returns a token without exposing the password (183 ms)
    ✓ stores a hashed password, never the plain text (104 ms)
    ✓ normalises the email to lower case (102 ms)
    ✓ ignores any attempt to self-register as an admin (111 ms)
    ✓ rejects a duplicate email with 409 (112 ms)
    ✓ rejects missing name with 400 (10 ms)
    ✓ rejects invalid email with 400 (9 ms)
    ✓ rejects short password with 400 (10 ms)
  POST /api/auth/login
    ✓ returns a signed JWT carrying the user id and role (190 ms)
    ✓ accepts the email in any letter case (187 ms)
    ✓ rejects a wrong password with 401 (208 ms)
    ✓ rejects an unknown email with the same 401 message (106 ms)
    ✓ rejects a missing password with 400 (104 ms)

PASS tests/event-images.test.ts
  PUT /api/events/:id/image
    ✓ lets an admin attach a picture and returns a versioned image URL (94 ms)
    ✓ forbids non-admin users (15 ms)
    ✓ requires authentication (13 ms)
    ✓ rejects a missing image with 400 (17 ms)
    ✓ rejects plain text with 400 (18 ms)
    ✓ rejects an unsupported type (GIF) with 400 (15 ms)
    ✓ rejects broken base64 with 400 (15 ms)
    ✓ rejects a file whose contents do not match its declared type (17 ms)
    ✓ rejects images larger than 2 MB (50 ms)
    ✓ answers an oversized request body with 413 (69 ms)
    ✓ returns 404 for an unknown event (39 ms)
  GET /api/events/:id/image
    ✓ serves the picture publicly with its content type and long-lived caching (39 ms)
    ✓ returns 404 when the event has no picture (16 ms)
  DELETE /api/events/:id/image
    ✓ lets an admin remove the picture (24 ms)
    ✓ forbids non-admin users (13 ms)
  image URLs in other responses
    ✓ lists events with imageUrl and never the raw image bytes (21 ms)
    ✓ includes the event's imageUrl in bookings (29 ms)

PASS tests/events.test.ts
  authentication on event routes
    ✓ rejects requests without a token (81 ms)
    ✓ rejects an invalid token (15 ms)
    ✓ rejects a token for a user that no longer exists (18 ms)
  POST /api/events
    ✓ lets an admin create an event (20 ms)
    ✓ forbids non-admin users (13 ms)
    ✓ rejects a duplicate event code, ignoring letter case (29 ms)
    ✓ rejects missing name with 400 (13 ms)
    ✓ rejects blank venue with 400 (13 ms)
    ✓ rejects unknown category with 400 (16 ms)
    ✓ rejects invalid date with 400 (16 ms)
    ✓ rejects date in the past with 400 (18 ms)
    ✓ rejects negative price with 400 (16 ms)
    ✓ rejects fractional seats with 400 (17 ms)
    ✓ rejects negative seats with 400 (20 ms)
    ✓ rejects code with spaces with 400 (17 ms)
  GET /api/events
    ✓ lists only upcoming events, soonest first (21 ms)
    ✓ includes sold-out upcoming events so the UI can show them as sold out (16 ms)
  GET /api/events/:id
    ✓ returns one event (19 ms)
    ✓ returns 404 for an unknown or malformed id (16 ms)
  PUT /api/events/:id
    ✓ lets an admin update some fields and leaves the rest unchanged (19 ms)
    ✓ allows keeping the same code (15 ms)
    ✓ rejects changing the code to another event's code (18 ms)
    ✓ does not allow seats to be edited directly (use add-seats) (16 ms)
    ✓ rejects an empty update (13 ms)
    ✓ forbids non-admin users (12 ms)
    ✓ returns 404 for an unknown event (13 ms)
  DELETE /api/events/:id
    ✓ lets an admin delete an event (22 ms)
    ✓ forbids non-admin users (17 ms)
    ✓ returns 404 for an unknown event (14 ms)
    ✓ refuses to delete an event that has confirmed bookings (21 ms)
    ✓ deletes an event whose bookings were all cancelled, along with those bookings (24 ms)

PASS tests/seed.test.ts
  seed
    ✓ creates the admin account and the sample events (254 ms)
    ✓ can run again on every start without duplicating or resetting data (195 ms)
    ✓ does not bring back sample events that an admin deleted (195 ms)

PASS tests/booking.test.ts
  POST /api/events/:id/book
    ✓ books tickets, stores the booking and decreases seats available (91 ms)
    ✓ allows booking every remaining seat (22 ms)
    ✓ rejects zero tickets with 400 and leaves seats unchanged (15 ms)
    ✓ rejects negative tickets with 400 and leaves seats unchanged (15 ms)
    ✓ rejects fractional tickets with 400 and leaves seats unchanged (14 ms)
    ✓ rejects tickets as a string with 400 and leaves seats unchanged (15 ms)
    ✓ rejects missing tickets with 400 and leaves seats unchanged (21 ms)
    ✓ rejects more tickets than seats available with a clear message (15 ms)
    ✓ rejects booking a sold-out event (15 ms)
    ✓ rejects booking an event that has already started (16 ms)
    ✓ returns 404 for an unknown event (15 ms)
    ✓ requires authentication (11 ms)
    ✓ never oversells when requests arrive at the same time (30 ms)
  POST /api/events/:id/add-seats
    ✓ lets an admin add seats (21 ms)
    ✓ forbids non-admin users (16 ms)
    ✓ rejects zero seats with 400 (18 ms)
    ✓ rejects negative seats with 400 (16 ms)
    ✓ rejects fractional seats with 400 (15 ms)
    ✓ rejects missing seats with 400 (16 ms)
    ✓ returns 404 for an unknown event (14 ms)

PASS tests/my-bookings.test.ts
  GET /api/bookings/me
    ✓ returns only the logged-in user's bookings, newest first (130 ms)
    ✓ keeps the total price from booking time even if the event price changes later (28 ms)
    ✓ includes cancelled bookings with their status (35 ms)
    ✓ returns an empty list for a user without bookings (16 ms)
    ✓ requires authentication (12 ms)
  POST /api/bookings/:id/cancel
    ✓ cancels the booking and returns its tickets to the event (33 ms)
    ✓ does not allow a booking to be cancelled twice (36 ms)
    ✓ returns seats only once when two cancellations arrive together (43 ms)
    ✓ forbids cancelling someone else's booking (36 ms)
    ✓ forbids even an admin from cancelling another user’s booking (33 ms)
    ✓ refuses to cancel once the event has started (37 ms)
    ✓ returns 404 for an unknown or malformed booking id (20 ms)
    ✓ requires authentication (11 ms)

PASS tests/events-search.test.ts
  GET /api/events/search
    ✓ requires authentication (3 ms)
    ✓ returns all upcoming events when no filters are given (7 ms)
    ✓ matches part of the name, ignoring case, and skips past events (6 ms)
    ✓ filters by venue (4 ms)
    ✓ filters by category, ignoring case (5 ms)
    ✓ filters by date range (inclusive) (5 ms)
    ✓ filters by price range (inclusive) (5 ms)
    ✓ matches free text "q" against name or venue (4 ms)
    ✓ combines filters (17 ms)
    ✓ returns an empty list when nothing matches (4 ms)
    ✓ rejects unknown category with 400 (4 ms)
    ✓ rejects non-numeric price with 400 (3 ms)
    ✓ rejects min price above max price with 400 (3 ms)
    ✓ rejects invalid date with 400 (3 ms)
    ✓ rejects from after to with 400 (3 ms)

PASS tests/error-handler.test.ts
  error handling
    ✓ answers malformed JSON with a 400 (13 ms)
    ✓ hides the details of unexpected errors behind a generic 500 (5 ms)

PASS tests/composition.test.ts
  createApp with injected dependencies
    ✓ delegates GET /api/events to the event service (10 ms)
    ✓ passes the authenticated user to the booking service (5 ms)
    ✓ still applies role checks in front of the services (4 ms)

PASS tests/cors.test.ts
  parseOrigins
    ✓ splits a comma-separated list and trims spaces and trailing slashes (1 ms)
    ✓ falls back to the local dev server when unset
  CORS
    ✓ allows the configured frontend origin (10 ms)
    ✓ does not allow other origins (4 ms)

PASS tests/health.test.ts
  GET /api/health
    ✓ reports that the API is up (6 ms)
    ✓ returns a JSON 404 for unknown routes (9 ms)

PASS tests/config.test.ts
  positiveInt
    ✓ reads a whole number above zero (1 ms)
    ✓ falls back to the default when missing or invalid (1 ms)

------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   96.91 |     82.3 |   96.93 |   98.03 |                   
 src                    |     100 |      100 |     100 |     100 |                   
  app.ts                |     100 |      100 |     100 |     100 |                   
  container.ts          |     100 |      100 |     100 |     100 |                   
 src/config             |   92.85 |       80 |     100 |     100 |                   
  env.ts                |   92.85 |       80 |     100 |     100 | 8,31-32           
 src/errors             |     100 |    66.66 |     100 |     100 |                   
  AppError.ts           |     100 |    66.66 |     100 |     100 | 35                
 src/lib                |     100 |      100 |     100 |     100 |                   
  prisma.ts             |     100 |      100 |     100 |     100 |                   
  tokens.ts             |     100 |      100 |     100 |     100 |                   
 src/middleware         |   98.73 |    83.87 |     100 |     100 |                   
  auth.ts               |      96 |     87.5 |     100 |     100 | 48                
  errorHandler.ts       |     100 |      100 |     100 |     100 |                   
  loginRateLimit.ts     |     100 |       50 |     100 |     100 | 18-43             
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
 src/modules/events     |    93.1 |    71.42 |   92.85 |   94.69 |                   
  event-image.routes.ts |     100 |      100 |     100 |     100 |                   
  event-image.ts        |      85 |    45.45 |      50 |   88.23 | 8,10              
  event.routes.ts       |     100 |      100 |     100 |     100 |                   
  event.schemas.ts      |     100 |      100 |     100 |     100 |                   
  event.serializer.ts   |     100 |      100 |     100 |     100 |                   
  event.service.ts      |   87.71 |    71.42 |   94.11 |   89.79 | 11,56-57,67-68    
------------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 96.91% ( 377/389 )
Branches     : 82.3% ( 107/130 )
Functions    : 96.93% ( 95/98 )
Lines        : 98.03% ( 349/356 )
================================================================================
Test Suites: 13 passed, 13 total
Tests:       130 passed, 130 total
Snapshots:   0 total
Time:        11.734 s, estimated 13 s
Ran all test suites.
```

## Frontend: `npm run test:coverage`

```text
RUN  v5.1.2 /home/user/eventra/frontend
      Coverage enabled with v8

 ✓ src/pages/LoginPage.test.tsx (4 tests) 988ms
   ✓ LoginPage (4)
     ✓ logs in, stores the token and goes to the events page 449ms
 ✓ src/pages/RegisterPage.test.tsx (3 tests) 1142ms
   ✓ RegisterPage (3)
     ✓ creates an account and logs the user in 585ms
     ✓ shows the server error, e.g. an email that is already registered 304ms
 ✓ src/components/EventFormDialog.test.tsx (7 tests) 1241ms
   ✓ EventFormDialog (7)
     ✓ creates an event from the form 427ms
     ✓ shows a duplicate-code error from the server 326ms
 ✓ src/pages/LandingPage.test.tsx (5 tests) 369ms
 ✓ src/pages/EventsPage.test.tsx (6 tests) 516ms
 ✓ src/components/SearchFilters.test.tsx (3 tests) 394ms
 ✓ src/hooks/useAsyncData.test.ts (5 tests) 244ms
 ✓ src/components/BookTicketsDialog.test.tsx (5 tests) 322ms
 ✓ src/App.test.tsx (5 tests) 258ms
 ✓ src/components/EventCard.test.tsx (8 tests) 241ms
 ✓ src/components/AddSeatsDialog.test.tsx (2 tests) 211ms
 ✓ src/pages/MyBookingsPage.test.tsx (4 tests) 232ms
 ✓ src/components/ImagePicker.test.tsx (3 tests) 204ms
 ✓ src/components/Navbar.test.tsx (2 tests) 181ms
 ✓ src/components/BookingCard.test.tsx (5 tests) 142ms
 ✓ src/context/ThemeProvider.test.tsx (4 tests) 142ms
 ✓ src/components/TaglineReveal.test.tsx (3 tests) 104ms
 ✓ src/components/Mascot.test.tsx (4 tests) 59ms
 ✓ src/components/Tilt.test.tsx (2 tests) 44ms
 ✓ src/pages/NotFoundPage.test.tsx (1 test) 99ms
 ✓ src/components/Reveal.test.tsx (2 tests) 47ms
 ✓ src/components/ProtectedRoute.test.tsx (2 tests) 39ms
 ✓ src/lib/image.test.ts (5 tests) 15ms
 ✓ src/api/client.test.ts (6 tests) 14ms
 ✓ src/lib/authSchemas.test.ts (10 tests) 11ms
 ✓ src/lib/mascot.test.ts (5 tests) 6ms
 ✓ src/api/events.test.ts (3 tests) 6ms
 ✓ src/lib/eventRules.test.ts (4 tests) 6ms
 ✓ src/lib/format.test.ts (3 tests) 6ms
 ✓ src/lib/tilt.test.ts (4 tests) 6ms

 Test Files  30 passed (30)
      Tests  125 passed (125)
   Start at  04:08:21
   Duration  17.60s (import 40%, environment 31%, tests 16%, setup 9%, worker 2%, transform 1%)

Environment  jsdom was created 30 times · 14.36s total, 31% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

JUNIT report written to /home/user/eventra/frontend/reports/junit.xml
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   85.73 |     85.1 |   82.07 |   88.32 |                   
 src               |     100 |       50 |     100 |     100 |                   
  App.tsx          |     100 |       50 |     100 |     100 | 20                
 src/api           |   77.61 |     92.1 |   26.31 |   82.35 |                   
  auth.ts          |      50 |      100 |       0 |      50 | 5,8               
  bookings.ts      |      50 |      100 |       0 |      60 | 5,10              
  client.ts        |   96.29 |       95 |      80 |     100 | 59                
  events.ts        |      70 |    88.88 |   11.11 |      75 | 19-20,26,31,35    
 src/components    |   87.73 |    87.77 |   85.71 |   90.96 |                   
  ...atsDialog.tsx |    87.5 |    86.66 |     100 |   93.33 | 29                
  AppLayout.tsx    |       0 |      100 |       0 |       0 | 7                 
  ...etsDialog.tsx |    92.3 |    89.47 |   85.71 |   95.45 | 61                
  BookingCard.tsx  |     100 |    94.11 |     100 |     100 | 53                
  ...irmDialog.tsx |   77.77 |       80 |     100 |   77.77 | 24-25             
  EventCard.tsx    |     100 |    94.44 |     100 |     100 | 20                
  ...ormDialog.tsx |   92.98 |    93.84 |     100 |   97.61 | 102               
  ImagePicker.tsx  |   65.51 |    81.25 |   44.44 |   65.38 | 29,37-39,60,71-76 
  Mascot.tsx       |   95.23 |    88.88 |     100 |     100 | 60-71             
  Modal.tsx        |     100 |       50 |     100 |     100 | 15                
  Navbar.tsx       |   90.24 |     90.9 |   81.25 |    92.1 | 78-79,91          
  ...wordField.tsx |      50 |       70 |   33.33 |   66.66 | 29                
  Reveal.tsx       |     100 |    88.88 |     100 |     100 | 14                
  ...chFilters.tsx |    91.3 |       75 |     100 |   89.47 | 27-28             
  ...ineReveal.tsx |    90.9 |    84.21 |     100 |    92.3 | 34-36             
  TextField.tsx    |     100 |    77.77 |     100 |     100 | 20,27             
  Tilt.tsx         |   86.95 |    84.21 |     100 |     100 | 15,28,45          
  Toast.tsx        |   27.27 |        0 |   14.28 |   42.85 | 16-18,26          
 src/context       |   88.67 |    77.77 |   94.44 |    91.3 |                   
  AuthContext.tsx  |   83.33 |       75 |   88.88 |   81.81 | 14,29-31          
  ...eProvider.tsx |     100 |       50 |     100 |     100 | 18                
  auth-context.ts  |      80 |       50 |     100 |     100 | 17                
  theme-context.ts |      90 |       90 |     100 |     100 | 22                
 src/hooks         |     100 |       96 |     100 |     100 |                   
  useAsyncData.ts  |     100 |    93.33 |     100 |     100 | 48                
 src/lib           |   77.46 |    84.84 |   90.47 |   79.03 |                   
  authSchemas.ts   |     100 |       50 |     100 |     100 | 30                
  image.ts         |   38.46 |       50 |   33.33 |   38.09 | 24-38             
 src/pages         |   82.14 |    70.73 |   79.16 |   83.16 |                   
  EventsPage.tsx   |   53.84 |    53.33 |   52.63 |      50 | 74-76,101-138     
  ...kingsPage.tsx |    91.3 |    84.21 |    92.3 |   94.73 | 95                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 85.73% ( 613/715 )
Branches     : 85.1% ( 440/517 )
Functions    : 82.07% ( 206/251 )
Lines        : 88.32% ( 537/608 )
================================================================================
```
