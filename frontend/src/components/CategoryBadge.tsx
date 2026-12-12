import type { Category } from '../types'
import { formatCategory } from '../lib/format'

/** Visual identity per category, shared by cards and badges. */
export const categoryStyles: Record<Category, { badge: string; gradient: string; icon: string }> = {
  CONCERT: { badge: 'bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-500/30', gradient: 'from-fuchsia-600 via-purple-600 to-indigo-700', icon: '🎸' },
  CONFERENCE: { badge: 'bg-sky-500/15 text-sky-300 ring-sky-500/30', gradient: 'from-sky-600 via-cyan-600 to-teal-600', icon: '🎤' },
  SPORTS: { badge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30', gradient: 'from-emerald-600 via-green-600 to-lime-600', icon: '🏟️' },
  THEATRE: { badge: 'bg-amber-500/15 text-amber-300 ring-amber-500/30', gradient: 'from-amber-500 via-orange-600 to-rose-600', icon: '🎭' },
}

export default function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${categoryStyles[category].badge}`}>
      {formatCategory(category)}
    </span>
  )
}
