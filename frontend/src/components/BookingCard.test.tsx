import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookingCard from './BookingCard'
import { inDays, makeBooking, makeEvent } from '../test/fixtures'

describe('BookingCard', () => {
  it('shows the booking summary', () => {
    render(<BookingCard booking={makeBooking({ tickets: 3, totalPrice: 1500 })} onCancel={vi.fn()} />)
    expect(screen.getByText('Indie Nights Live')).toBeInTheDocument()
    expect(screen.getByText('3 tickets')).toBeInTheDocument()
    expect(screen.getByText('₹1,500')).toBeInTheDocument()
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
  })

  it('offers Cancel on a confirmed booking for a future event', async () => {
    const onCancel = vi.fn()
    const booking = makeBooking()
    render(<BookingCard booking={booking} onCancel={onCancel} />)
    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }))
    expect(onCancel).toHaveBeenCalledWith(booking)
  })

  it('has no Cancel button once the booking is cancelled', () => {
    render(<BookingCard booking={makeBooking({ status: 'CANCELLED' })} onCancel={vi.fn()} />)
    expect(screen.getByText('Cancelled')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
  })

  it('has no Cancel button once the event has started', () => {
    render(<BookingCard booking={makeBooking({ event: makeEvent({ startsAt: inDays(-1) }) })} onCancel={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
    expect(screen.getByText(/event has started/i)).toBeInTheDocument()
  })

  it("shows the event's picture as a thumbnail", () => {
    render(<BookingCard booking={makeBooking({ event: makeEvent({ name: 'Jazz', imageUrl: '/api/events/e/image?v=3' }) })} onCancel={vi.fn()} />)
    expect(screen.getByRole('img', { name: 'Jazz' })).toHaveAttribute('src', '/api/events/e/image?v=3')
  })
})
