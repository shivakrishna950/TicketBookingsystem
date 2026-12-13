import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

interface LegalSection {
  heading: string
  body: string[]
}

const PRIVACY: LegalSection[] = [
  { heading: 'What we store', body: ['Your name, your email address and a bcrypt hash of your password. We never store your password itself.', 'Your bookings: which event, how many tickets, the price at the time of booking and whether you cancelled.'] },
  { heading: 'What we do not store', body: ['No payment details, no location and no tracking or advertising cookies.'] },
  { heading: 'Data in your browser', body: ['Your sign in token and your light or dark mode choice are kept in your browser’s local storage. Logging out removes the token.'] },
  { heading: 'Who can see it', body: ['Only you can see your bookings. Event organisers with an admin account manage events but do not see who booked them through this app.'] },
  { heading: 'Questions', body: ['Eventra is a demonstration project. Contact the project owner through the repository for any question about your data.'] },
]

const TERMS: LegalSection[] = [
  { heading: 'Using Eventra', body: ['You need a free account to browse and book events. Keep your password to yourself; you are responsible for bookings made from your account.'] },
  { heading: 'Bookings', body: ['A booking reserves the number of seats you chose at the price shown when you confirmed. Booking closes when the event starts.'] },
  { heading: 'Cancellations', body: ['You can cancel a confirmed booking from My bookings until the event starts. Cancelled seats return to sale straight away.'] },
  { heading: 'Events', body: ['Organisers can change event details or add seats. An event with confirmed bookings cannot be deleted.'] },
  { heading: 'Demonstration service', body: ['Eventra is a demonstration project. No real payments are taken and events listed may be samples.'] },
]

const PAGES = {
  privacy: { title: 'Privacy policy', intro: 'What Eventra keeps about you, and why.', sections: PRIVACY },
  terms: { title: 'Terms of use', intro: 'The simple rules for booking with Eventra.', sections: TERMS },
}

/** Privacy policy and terms of use. */
export default function LegalPage({ page }: { page: keyof typeof PAGES }) {
  const { title, intro, sections } = PAGES[page]
  return (
    <>
      <title>{`${title} · Eventra`}</title>
      <Navbar variant="landing" />
      <main id="main" className="mx-auto max-w-[680px] space-y-12 px-6 py-16">
        <header className="space-y-3">
          <h1 className="heading-3 text-fg">{title}</h1>
          <p className="title-2 text-muted">{intro}</p>
          <p className="caption-5 text-faint">Last updated 13 December 2026</p>
        </header>
        {sections.map(({ heading, body }) => (
          <section key={heading} className="space-y-3">
            <h2 className="heading-6 text-fg">{heading}</h2>
            {body.map((paragraph) => (
              <p key={paragraph} className="body-3 text-soft">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </main>
      <Footer />
    </>
  )
}
