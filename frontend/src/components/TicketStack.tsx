import { CalendarBlankIcon, MapPinIcon } from '@phosphor-icons/react'
import type { Category } from '../types'
import { categoryStyles } from '../lib/categoryStyles'
import Tilt from './Tilt'

interface TicketProps {
  title: string
  venue: string
  date: string
  price: string
  category: Category
  className?: string
}

/** One decorative ticket: flat surfaces, a perforated divider and the category icon. */
function Ticket({ title, venue, date, price, category, className = '' }: TicketProps) {
  const { icon: CategoryIcon, tint } = categoryStyles[category]
  return (
    <div className={`w-72 rounded-2xl border border-line-strong bg-elevated p-2 shadow-2xl shadow-black/40 ${className}`}>
      <div className="flex items-start justify-between gap-3 rounded-lg bg-subtle p-4">
        <div>
          <p className="eyebrow">Admit one</p>
          <p className="mt-1 title-2 text-fg">{title}</p>
        </div>
        <CategoryIcon className={`h-6 w-6 shrink-0 ${tint}`} weight="duotone" />
      </div>
      <div className="mx-2 border-t border-dashed border-line-strong" />
      <div className="flex items-center justify-between gap-3 px-3 py-3">
        <div className="space-y-1 caption-5 text-muted">
          <p className="flex items-center gap-2">
            <CalendarBlankIcon className="h-4 w-4" /> {date}
          </p>
          <p className="flex items-center gap-2">
            <MapPinIcon className="h-4 w-4" /> {venue}
          </p>
        </div>
        <span className="font-mono body-1 text-fg">{price}</span>
      </div>
    </div>
  )
}

/** Three tickets at different depths that tilt with the pointer. Decorative only. */
export default function TicketStack({ className = '' }: { className?: string }) {
  return (
    <Tilt max={12} glare={false} className={`h-80 w-full max-w-lg ${className}`}>
      <div aria-hidden="true">
        <div className="tilt-depth absolute left-0 top-8 [--depth:40px]">
          <Ticket title="Indie Nights Live" venue="Phoenix Arena" date="Thu, 7:00 pm" price="₹1,499" category="CONCERT" className="-rotate-6 animate-float" />
        </div>
        <div className="tilt-depth absolute right-0 top-0 [--depth:72px]">
          <Ticket title="DevCon India" venue="HICC, Hyderabad" date="Fri, 9:00 am" price="₹4,999" category="CONFERENCE" className="rotate-6 animate-float [animation-delay:1.5s]" />
        </div>
        <div className="tilt-depth absolute left-1/4 top-1/2 [--depth:112px]">
          <Ticket title="City Derby Final" venue="Salt Lake Stadium" date="Sun, 5:00 pm" price="₹599" category="SPORTS" className="-rotate-2 animate-float [animation-delay:3s]" />
        </div>
      </div>
    </Tilt>
  )
}
