/** Landing page copy, written from docs/LANDING_PAGE.md. Kept apart from layout so it is easy to edit. */

export const hero = {
  lines: ['The last seats go fast.', 'Claim yours in seconds.'],
  subheadline: 'Eventra lists concerts, conferences, sports and theatre across India. Find your night, pick your tickets and get a confirmed booking in three steps.',
  cta: 'Create free account',
  proof: ['Free cancellation until the show starts', 'Your seat is locked while you book'],
}

export const tagline = ['When the last seat is gone,', 'it is gone.', 'Eventra makes sure', 'the one you picked stays yours.']

export const benefits = [
  { title: 'Seats that are really yours', body: 'Every booking locks the event while it is confirmed, so two people can never buy the same last seat.' },
  { title: 'Cancel without a phone call', body: 'Cancel from My bookings any time before the event starts, and the seats go straight back on sale.' },
  { title: 'Find the right night fast', body: 'Search by name or venue, then filter by category, dates and price.' },
  { title: 'The price, up front', body: 'Your total updates as you choose tickets, and the price is saved with your booking.' },
]

export const steps = [
  { title: 'Create your free account', body: 'Your name, your email and a password. That is all we ask for.' },
  { title: 'Find your event', body: 'Browse everything coming up, or search and filter to the exact night you want.' },
  { title: 'Pick tickets and confirm', body: 'Choose how many, check the total, and the booking is yours.' },
]

/** Facts that can be checked in this repository; no invented customers or testimonials. */
export const facts = [
  { value: '4', label: 'event categories, from stadium finals to small theatre nights' },
  { value: '123', label: 'automated API checks run on every change we ship' },
  { value: '0', label: 'seats oversold when two people race for the last one in our tests' },
]

export const faqs = [
  { q: 'Is Eventra free to use?', a: 'Creating an account is free. Each event shows its ticket price, and your booking total is that price times the number of tickets.' },
  { q: 'How many tickets can I book at once?', a: 'Any number from one up to the seats left for that event.' },
  { q: 'Can I cancel a booking?', a: 'Yes. Open My bookings and cancel any time before the event starts. The seats go back on sale right away.' },
  { q: 'What happens if two people try to book the last seat?', a: 'The first confirmed booking gets it. The other person is told the event is sold out, and no second booking is made.' },
  { q: 'Can I book an event that has already started?', a: 'No. Booking closes when the event starts.' },
  { q: 'Which events can I find?', a: 'Concerts, conferences, sports and theatre. Search by name or venue and filter by category, dates and price.' },
  { q: 'Who adds the events?', a: 'Organisers with an admin account create and manage events, including seats and pictures.' },
  { q: 'Is my password safe?', a: 'Passwords are stored only as bcrypt hashes, never as plain text, and your sign in token expires after one day.' },
  { q: 'Does it work on my phone?', a: 'Yes. Every page is built to work from a 390 px phone screen up to a large desktop.' },
]
