import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchFilters from './SearchFilters'

describe('SearchFilters', () => {
  it('submits the chosen filters', async () => {
    const onSearch = vi.fn()
    render(<SearchFilters onSearch={onSearch} />)

    await userEvent.type(screen.getByLabelText(/search/i), 'jazz')
    await userEvent.selectOptions(screen.getByLabelText(/category/i), 'CONCERT')
    await userEvent.type(screen.getByLabelText(/min price/i), '100')
    await userEvent.type(screen.getByLabelText(/max price/i), '900')
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }))

    expect(onSearch).toHaveBeenLastCalledWith(
      expect.objectContaining({ q: 'jazz', category: 'CONCERT', minPrice: '100', maxPrice: '900' }),
    )
  })

  it('refuses a minimum price above the maximum', async () => {
    const onSearch = vi.fn()
    render(<SearchFilters onSearch={onSearch} />)
    await userEvent.type(screen.getByLabelText(/min price/i), '900')
    await userEvent.type(screen.getByLabelText(/max price/i), '100')
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Min price cannot be more than max price')
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('clears all filters', async () => {
    const onSearch = vi.fn()
    render(<SearchFilters onSearch={onSearch} />)
    await userEvent.type(screen.getByLabelText(/search/i), 'jazz')
    await userEvent.click(screen.getByRole('button', { name: /clear/i }))

    expect(screen.getByLabelText(/search/i)).toHaveValue('')
    expect(onSearch).toHaveBeenLastCalledWith({})
  })
})
