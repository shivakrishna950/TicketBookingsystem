import { toSearchParams } from './events'

describe('toSearchParams', () => {
  it('skips empty filters', () => {
    expect(toSearchParams({ q: '  ', category: '', minPrice: '' }).toString()).toBe('')
  })

  it('sends dates as the start and end of the chosen local days', () => {
    const params = toSearchParams({ from: '2027-01-10', to: '2027-01-12' })
    expect(params.get('from')).toBe(new Date('2027-01-10T00:00:00').toISOString())
    expect(params.get('to')).toBe(new Date('2027-01-12T23:59:59.999').toISOString())
  })

  it('passes through text, category and prices', () => {
    const params = toSearchParams({ q: ' jazz ', category: 'CONCERT', minPrice: '0', maxPrice: '900' })
    expect(Object.fromEntries(params)).toEqual({ q: 'jazz', category: 'CONCERT', minPrice: '0', maxPrice: '900' })
  })
})
