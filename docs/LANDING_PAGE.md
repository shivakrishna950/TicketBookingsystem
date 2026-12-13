# Landing page plan

Written before building, following the landing page design skill (Part A). The theme is an original
"iron and emerald" look: near black steel surfaces and one emerald accent. It deliberately uses no
names, logos, characters or artwork from any film or studio.

**One offer → one audience → one primary action**

- **Offer:** a free Eventra account to book concert, conference, sports and theatre tickets.
- **Audience:** people in India looking for something to do on a specific night, mostly arriving from search or a shared link.
- **Primary action:** **Create free account** (goes to `/register`). A conversion is a completed sign up.

Assumptions (no answers were available, so stated here): traffic is organic search and shared links,
visitors know they want tickets but not Eventra, and the top objections are "will my seat really be
mine", "can I get out of it" and "is it worth making another account".

## 1. Page outline

1. Floating navigation (logo, How it works, FAQ, theme toggle, Log in)
2. Hero: headline, subheadline, primary CTA, proof line, ticket stack visual
3. Tagline reveal (large type, words light up on scroll)
4. Benefits (four)
5. How it works (three steps)
6. Proof: facts about how the product is built, not testimonials
7. FAQ (nine questions)
8. Final CTA with risk reversal (same CTA as the hero)
9. Footer with privacy and terms links

## 2. Hero copy

- **Headline:** The last seats go fast. / Claim yours in seconds.
- **Subheadline:** Eventra lists concerts, conferences, sports and theatre across India. Find your night, pick your tickets and get a confirmed booking in three steps.
- **CTA:** Create free account
- **Proof line:** Free cancellation until the show starts · Your seat is locked while you book

## 3. Benefits

- **Seats that are really yours.** Every booking locks the event while it is confirmed, so two people can never buy the same last seat.
- **Cancel without a phone call.** Cancel from My bookings any time before the event starts, and the seats go straight back on sale.
- **Find the right night fast.** Search by name or venue, then filter by category, dates and price.
- **The price, up front.** Your total updates as you choose tickets, and the price is saved with your booking.

## 4. How it works

1. **Create your free account.** Name, email and a password. That is all.
2. **Find your event.** Browse what is coming up or search and filter.
3. **Pick tickets and confirm.** Choose how many, check the total, and the booking is yours.

## 5. Proof

No testimonials or customer numbers are shown, because none exist yet and the skill forbids inventing
them. The proof section states facts about the product that can be checked in this repository:

- 4 event categories
- 123 automated API checks run on every change
- 0 seats oversold in the concurrent booking test

## 6. FAQ

1. **Is Eventra free to use?** Creating an account is free. Each event shows its ticket price, and your booking total is that price times the number of tickets.
2. **How many tickets can I book at once?** Any number from one up to the seats left for that event.
3. **Can I cancel a booking?** Yes. Open My bookings and cancel any time before the event starts. The seats go back on sale right away.
4. **What happens if two people try to book the last seat?** The first confirmed booking gets it. The other person is told the event is sold out, and no second booking is made.
5. **Can I book an event that has already started?** No. Booking closes when the event starts.
6. **Which events can I find?** Concerts, conferences, sports and theatre. Search by name or venue and filter by category, dates and price.
7. **Who adds the events?** Organisers with an admin account create and manage events, including seats and pictures.
8. **Is my password safe?** Passwords are stored only as bcrypt hashes, never as plain text, and your sign in token expires after one day.
9. **Does it work on my phone?** Yes. Every page is built to work from a 390 px phone screen up to a large desktop.

## 7. SEO and AEO

**Index** the landing page: it is evergreen and matches "book event tickets" intent. Privacy and terms are
indexed; the app pages behind login are not linkable for crawlers anyway.

- **Title:** Eventra · Book concert, sports and theatre tickets
- **Meta description:** Find concerts, conferences, sports and theatre across India and book your seats in three steps. Free account, free cancellation until the show starts.
- The FAQ is plain question and answer text and is also published as `FAQPage` structured data.

## 8. Layout

**Type A, classic hero plus sections.** The product is easy to understand from one visual (a ticket and
its seat count), the offer is free, and the main objections are answered by short sections plus the FAQ.
A long form story would be overkill for a free sign up.
