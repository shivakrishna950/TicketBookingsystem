import { useState, type FormEvent } from 'react'
import { CATEGORIES, type EventFilters } from '../types'
import { formatCategory } from '../lib/format'
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'

const EMPTY: Required<EventFilters> = { q: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

/** Drops empty values so only active filters are sent. */
function activeFilters(filters: Required<EventFilters>): EventFilters {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '')) as EventFilters
}

/** Search box plus category, date and price filters. */
export default function SearchFilters({ onSearch }: { onSearch: (filters: EventFilters) => void }) {
  const [filters, setFilters] = useState(EMPTY)
  const [error, setError] = useState<string | null>(null)

  const set = (field: keyof EventFilters) => (e: { target: { value: string } }) => setFilters((f) => ({ ...f, [field]: e.target.value }))

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (filters.minPrice && filters.maxPrice && Number(filters.minPrice) > Number(filters.maxPrice)) {
      setError('Min price cannot be more than max price')
      return
    }
    if (filters.from && filters.to && filters.from > filters.to) {
      setError('The "from" date must be before the "to" date')
      return
    }
    setError(null)
    onSearch(activeFilters(filters))
  }

  function clear() {
    setFilters(EMPTY)
    setError(null)
    onSearch({})
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-4 sm:p-6" role="search">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="filter-q" className="sr-only">
            Search
          </label>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden="true" />
          <input id="filter-q" className="input pl-10" placeholder="Search by event name or venue…" value={filters.q} onChange={set('q')} />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1 sm:flex-none">
            Search
          </button>
          <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={clear}>
            <XIcon className="h-4 w-4" aria-hidden="true" /> Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <label htmlFor="filter-category" className="label">
            Category
          </label>
          <select id="filter-category" className="input" value={filters.category} onChange={set('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {formatCategory(c)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-from" className="label">
            From
          </label>
          <input id="filter-from" type="date" className="input" value={filters.from} onChange={set('from')} />
        </div>
        <div>
          <label htmlFor="filter-to" className="label">
            To
          </label>
          <input id="filter-to" type="date" className="input" value={filters.to} onChange={set('to')} />
        </div>
        <div>
          <label htmlFor="filter-min" className="label">
            Min price
          </label>
          <input id="filter-min" type="number" min={0} className="input" placeholder="₹0" value={filters.minPrice} onChange={set('minPrice')} />
        </div>
        <div>
          <label htmlFor="filter-max" className="label">
            Max price
          </label>
          <input id="filter-max" type="number" min={0} className="input" placeholder="Any" value={filters.maxPrice} onChange={set('maxPrice')} />
        </div>
      </div>

      {error && (
        <p role="alert" className="body-6 text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </form>
  )
}
