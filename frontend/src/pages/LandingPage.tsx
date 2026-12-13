import { Link } from 'react-router-dom'
import { ArrowCounterClockwiseIcon, ArrowRightIcon, CaretDownIcon, LockSimpleIcon, MagnifyingGlassIcon, ReceiptIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { useAuth } from '../context/auth-context'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Reveal from '../components/Reveal'
import TaglineReveal from '../components/TaglineReveal'
import TicketStack from '../components/TicketStack'
import { benefits, facts, faqs, hero, steps, tagline } from '../content/landing'

const benefitIcons = [ShieldCheckIcon, ArrowCounterClockwiseIcon, MagnifyingGlassIcon, ReceiptIcon]

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
}

/** The one primary action: sign up, or for someone already logged in, go to their events. */
function PrimaryCta() {
  const { user } = useAuth()
  return (
    <Link to={user ? '/events' : '/register'} className="btn-primary group">
      {user ? 'Go to your events' : hero.cta}
      <ArrowRightIcon className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5" weight="bold" aria-hidden="true" />
    </Link>
  )
}

function SectionHeader({ eyebrow, title, id }: { eyebrow: string; title: string; id: string }) {
  return (
    <div className="max-w-[680px] space-y-3">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="heading-4 text-fg md:heading-3">
        {title}
      </h2>
    </div>
  )
}

/** Public landing page: hero, tagline reveal, benefits, how it works, proof, FAQ and final call to action. */
export default function LandingPage() {
  return (
    <>
      <title>Eventra · Book concert, sports and theatre tickets</title>
      <Navbar variant="landing" />
      <main id="main">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-16 lg:grid-cols-[3fr_2fr] lg:pt-24">
          <div className="animate-fade-up space-y-8">
            <h1 id="hero-title" className="hero-text heading-4 max-w-[680px] sm:heading-2">
              {hero.lines[0]}
              <br />
              {hero.lines[1]}
            </h1>
            <p className="title-2 max-w-[680px] text-muted">{hero.subheadline}</p>
            <div className="space-y-4">
              <PrimaryCta />
              <ul className="flex flex-col gap-2 caption-1 text-muted">
                <li className="flex items-center gap-2">
                  <ArrowCounterClockwiseIcon className="h-4 w-4 text-accent" weight="bold" aria-hidden="true" /> {hero.proof[0]}
                </li>
                <li className="flex items-center gap-2">
                  <LockSimpleIcon className="h-4 w-4 text-accent" weight="bold" aria-hidden="true" /> {hero.proof[1]}
                </li>
              </ul>
            </div>
          </div>
          <TicketStack className="mx-auto hidden sm:block" />
        </section>

        {/* Tagline reveal */}
        <section className="border-y border-line bg-surface py-24">
          <div className="mx-auto max-w-6xl px-6">
            <TaglineReveal lines={tagline} />
          </div>
        </section>

        {/* Benefits */}
        <section aria-labelledby="benefits-title" className="mx-auto max-w-6xl space-y-12 px-6 py-24">
          <Reveal>
            <SectionHeader eyebrow="Why Eventra" title="Built for the night you have been waiting for" id="benefits-title" />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map(({ title, body }, i) => {
              const Icon = benefitIcons[i]
              return (
                <Reveal key={title}>
                  <article className="card h-full space-y-4 p-6 transition duration-300 hover:border-line-strong">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-accent">
                      <Icon className="h-5 w-5" weight="bold" aria-hidden="true" />
                    </span>
                    <h3 className="heading-6 text-fg">{title}</h3>
                    <p className="body-3 text-muted">{body}</p>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="steps-title" className="scroll-mt-24 border-y border-line bg-surface py-24">
          <div className="mx-auto max-w-6xl space-y-12 px-6">
            <Reveal>
              <SectionHeader eyebrow="How it works" title="Three steps from browsing to booked" id="steps-title" />
            </Reveal>
            <ol className="grid gap-8 md:grid-cols-3">
              {steps.map(({ title, body }, i) => (
                <Reveal key={title}>
                  <li className="space-y-3">
                    <span className="font-mono body-1 text-accent">0{i + 1}</span>
                    <h3 className="heading-6 text-fg">{title}</h3>
                    <p className="body-3 text-muted">{body}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Proof */}
        <section aria-labelledby="proof-title" className="mx-auto max-w-6xl space-y-12 px-6 py-24">
          <Reveal>
            <SectionHeader eyebrow="Under the hood" title="Every rule is tested before it reaches you" id="proof-title" />
          </Reveal>
          <dl className="grid gap-4 md:grid-cols-3">
            {facts.map(({ value, label }) => (
              <Reveal key={label}>
                <div className="card h-full space-y-2 p-6">
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-mono heading-2 text-fg">{value}</dd>
                  <dd className="body-6 text-muted">{label}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 border-y border-line bg-surface py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_2fr]">
            <Reveal>
              <SectionHeader eyebrow="FAQ" title="Questions, answered" id="faq-title" />
            </Reveal>
            <div className="divide-y divide-line border-y border-line">
              {faqs.map(({ q, a }) => (
                <details key={q} className="group py-2">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-2 py-3 title-3 text-fg transition duration-300 hover:bg-subtle [&::-webkit-details-marker]:hidden">
                    {q}
                    <CaretDownIcon className="h-4 w-4 shrink-0 text-muted transition duration-500 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="px-2 pb-3 body-3 text-muted">{a}</p>
                </details>
              ))}
            </div>
          </div>
          <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        </section>

        {/* Final call to action */}
        <section aria-labelledby="final-title" className="px-6 py-24">
          <Reveal className="mx-auto flex max-w-[680px] flex-col items-center gap-6 text-center">
            <h2 id="final-title" className="heading-4 text-fg md:heading-3">
              Your seat is waiting.
            </h2>
            <p className="title-2 text-muted">Free account. Free cancellation until the show starts.</p>
            <PrimaryCta />
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  )
}
