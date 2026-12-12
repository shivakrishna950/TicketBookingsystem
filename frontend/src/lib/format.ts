import type { Category } from '../types'

const rupees = (fractionDigits: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
const withPaise = rupees(2)
const wholeRupees = rupees(0)

/** A money amount: ₹1,499 for whole rupees, ₹250.50 when there are paise. */
export function formatAmount(amount: number): string {
  return (Number.isInteger(amount) ? wholeRupees : withPaise).format(amount)
}

/** A ticket price: like formatAmount, but a zero price reads "Free". */
export function formatPrice(amount: number): string {
  return amount === 0 ? 'Free' : formatAmount(amount)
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
