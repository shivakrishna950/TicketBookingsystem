import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MyBookingsPage from './MyBookingsPage'
import * as bookingsApi from '../api/bookings'
import { makeBooking, makeEvent } from '../test/fixtures'

vi.mock('../api/bookings')

const renderPage = () =>
  render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>,
  )

describe('MyBookingsPage', () => {
  it('lists the user’s bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([
      makeBooking({ id: 'b1', event: makeEvent({ name: 'Jazz Night' }) }),
      makeBooking({ id: 'b2', status: 'CANCELLED', event: makeEvent({ name: 'Rock Fest' }) }),
    ])
    renderPage()
    expect(await screen.findByText('Jazz Night')).toBeInTheDocument()
    expect(screen.getByText('Rock Fest')).toBeInTheDocument()
  })

  it('shows a friendly empty state', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([])
    renderPage()
    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument()
  })

  it('cancels a booking after confirmation and updates its status', async () => {
    const booking = makeBooking({ id: 'b1' })
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([booking])
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({ ...booking, status: 'CANCELLED', cancelledAt: new Date().toISOString() })
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /yes, cancel/i }))

    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith('b1')
    expect(await screen.findByText('Cancelled')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
  })
})

describe('MyBookingsPage stats', () => {
  it('shows ₹0 spent (not "Free") when every booking is cancelled', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([makeBooking({ status: 'CANCELLED' })])
    renderPage()
    expect(await screen.findByText('₹0')).toBeInTheDocument()
    expect(screen.queryByText('Free')).not.toBeInTheDocument()
  })
})
