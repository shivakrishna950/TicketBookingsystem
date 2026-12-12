import type { Category } from '../types'

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
const wholeRupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

/** ₹1,499 for whole amounts, ₹250.50 when there are paise, "Free" for zero. */
export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free'
  return Number.isInteger(amount) ? wholeRupees.format(amount) : rupees.format(amount).replace(/(\.\d)$/, '$10')
}

/** "Sat, 16 Jan 2027, 7:00 pm" in the viewer's local time zone. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatCategory(category: Category): string {
  return category.charAt(0) + category.slice(1).toLowerCase()
}
