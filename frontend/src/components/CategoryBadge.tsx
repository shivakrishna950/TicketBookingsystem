import type { Category } from '../types'
import { categoryStyles } from '../lib/categoryStyles'
import { formatCategory } from '../lib/format'

export default function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${categoryStyles[category].badge}`}>
      {formatCategory(category)}
    </span>
  )
}
