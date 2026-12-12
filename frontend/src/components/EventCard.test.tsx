import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventCard from './EventCard'
import { inDays, makeEvent } from '../test/fixtures'

const noop = () => {}
const handlers = { onBook: noop, onEdit: noop, onDelete: noop, onAddSeats: noop }

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={makeEvent()} isAdmin={false} {...handlers} />)
    expect(screen.getByRole('heading', { name: 'Indie Nights Live' })).toBeInTheDocument()
    expect(screen.getByText('Phoenix Arena')).toBeInTheDocument()
    expect(screen.getByText('₹500')).toBeInTheDocument()
    expect(screen.getByText('20 seats left')).toBeInTheDocument()
  })

  it('calls onBook when Book is clicked', async () => {
    const onBook = vi.fn()
    const event = makeEvent()
    render(<EventCard event={event} isAdmin={false} {...handlers} onBook={onBook} />)
    await userEvent.click(screen.getByRole('button', { name: /book/i }))
    expect(onBook).toHaveBeenCalledWith(event)
  })

  it('disables Book when the event is sold out', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} isAdmin={false} {...handlers} />)
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
  })

  it('disables Book when the event has started', () => {
    render(<EventCard event={makeEvent({ startsAt: inDays(-1) })} isAdmin={false} {...handlers} />)
    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled()
  })

  it('hides admin actions from regular users', () => {
    render(<EventCard event={makeEvent()} isAdmin={false} {...handlers} />)
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument()
  })

  it('shows edit, add seats and delete to admins', async () => {
    const onEdit = vi.fn()
    const onAddSeats = vi.fn()
    const onDelete = vi.fn()
    render(<EventCard event={makeEvent()} isAdmin {...handlers} onEdit={onEdit} onAddSeats={onAddSeats} onDelete={onDelete} />)

    await userEvent.click(screen.getByRole('button', { name: /edit/i }))
    await userEvent.click(screen.getByRole('button', { name: /add seats/i }))
    await userEvent.click(screen.getByRole('button', { name: /delete/i }))

    expect(onEdit).toHaveBeenCalled()
    expect(onAddSeats).toHaveBeenCalled()
    expect(onDelete).toHaveBeenCalled()
  })

  it('shows the event picture when it has one', () => {
    render(<EventCard event={makeEvent({ name: 'Jazz', imageUrl: '/api/events/e/image?v=2' })} isAdmin={false} {...handlers} />)
    expect(screen.getByRole('img', { name: 'Jazz' })).toHaveAttribute('src', '/api/events/e/image?v=2')
  })

  it('falls back to the category artwork without a picture', () => {
    render(<EventCard event={makeEvent({ imageUrl: null })} isAdmin={false} {...handlers} />)
    expect(screen.queryByRole('img', { name: 'Indie Nights Live' })).not.toBeInTheDocument()
  })
})
