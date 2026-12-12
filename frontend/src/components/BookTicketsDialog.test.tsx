import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookTicketsDialog from './BookTicketsDialog'
import { makeBooking, makeEvent } from '../test/fixtures'
import * as bookingsApi from '../api/bookings'
import { ApiError } from '../api/client'

vi.mock('../api/bookings')

describe('BookTicketsDialog', () => {
  const event = makeEvent({ price: 250, seatsAvailable: 5 })

  it('starts at 1 ticket and shows the running total', async () => {
    render(<BookTicketsDialog event={event} onClose={vi.fn()} onBooked={vi.fn()} />)
    const input = screen.getByLabelText(/number of tickets/i)
    expect(input).toHaveValue(1)
    expect(screen.getByText('₹250')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    expect(input).toHaveValue(3)
    expect(screen.getByText('₹750')).toBeInTheDocument()
  })

  it('does not go below 1 or above the seats available', async () => {
    render(<BookTicketsDialog event={event} onClose={vi.fn()} onBooked={vi.fn()} />)
    expect(screen.getByRole('button', { name: /decrease/i })).toBeDisabled()
    const input = screen.getByLabelText(/number of tickets/i)
    await userEvent.clear(input)
    await userEvent.type(input, '5')
    expect(screen.getByRole('button', { name: /increase/i })).toBeDisabled()
  })

  it('blocks submission and explains invalid counts', async () => {
    render(<BookTicketsDialog event={event} onClose={vi.fn()} onBooked={vi.fn()} />)
    const input = screen.getByLabelText(/number of tickets/i)
    await userEvent.clear(input)
    await userEvent.type(input, '9')
    expect(screen.getByText('Only 5 seats are available')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /confirm booking/i })).toBeDisabled()

    await userEvent.clear(input)
    expect(screen.getByText('Enter a whole number of at least 1')).toBeInTheDocument()
  })

  it('books the tickets and reports success', async () => {
    const booking = makeBooking({ tickets: 2 })
    vi.mocked(bookingsApi.bookTickets).mockResolvedValue(booking)
    const onBooked = vi.fn()
    render(<BookTicketsDialog event={event} onClose={vi.fn()} onBooked={onBooked} />)

    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(bookingsApi.bookTickets).toHaveBeenCalledWith(event.id, 2)
    expect(onBooked).toHaveBeenCalledWith(booking)
  })

  it('shows the server error when booking fails', async () => {
    vi.mocked(bookingsApi.bookTickets).mockRejectedValue(new ApiError('Only 1 seats are available for this event', 400))
    render(<BookTicketsDialog event={event} onClose={vi.fn()} onBooked={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seats are available for this event')
  })
})
