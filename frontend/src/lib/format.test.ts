import { formatAmount, formatCategory, formatPrice } from './format'

describe('formatting', () => {
  it('formats prices in Indian rupees', () => {
    expect(formatPrice(1499)).toBe('₹1,499')
    expect(formatPrice(250.5)).toBe('₹250.50')
    expect(formatPrice(0)).toBe('Free')
    expect(formatPrice(150000)).toBe('₹1,50,000')
  })

  it('formats money totals without the "Free" label', () => {
    expect(formatAmount(0)).toBe('₹0')
    expect(formatAmount(4497)).toBe('₹4,497')
  })

  it('turns category codes into readable labels', () => {
    expect(formatCategory('CONFERENCE')).toBe('Conference')
  })
})
