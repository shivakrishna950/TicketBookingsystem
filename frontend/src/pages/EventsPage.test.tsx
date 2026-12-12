import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import EventsPage from './EventsPage'
import { AuthProvider } from '../context/AuthContext'
import * as eventsApi from '../api/events'
import * as bookingsApi from '../api/bookings'
import { makeBooking, makeEvent } from '../test/fixtures'
import type { Role } from '../types'

vi.mock('../api/events')
vi.mock('../api/bookings')

function renderAs(role: Role) {
  localStorage.setItem('eventra.token', 't')
  localStorage.setItem('eventra.user', JSON.stringify({ id: 'u1', name: 'Asha Rao', email: 'a@b.c', role }))
  render(
    <AuthProvider>
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('EventsPage', () => {
  beforeEach(() => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([
      makeEvent({ id: 'e1', name: 'Jazz Night', seatsAvailable: 10 }),
      makeEvent({ id: 'e2', name: 'Sold Show', seatsAvailable: 0 }),
    ])
  })

  it('greets the user and lists upcoming events', async () => {
    renderAs('USER')
    expect(await screen.findByText('Jazz Night')).toBeInTheDocument()
    expect(screen.getByText(/Hi Asha, welcome back/)).toBeInTheDocument()
    expect(screen.getByText('2 events coming up')).toBeInTheDocument()
  })

  it('hides admin controls from regular users', async () => {
    renderAs('USER')
    await screen.findByText('Jazz Night')
    expect(screen.queryByRole('button', { name: /new event/i })).not.toBeInTheDocument()
  })

  it('shows the New event button to admins', async () => {
    renderAs('ADMIN')
    await screen.findByText('Jazz Night')
    await userEvent.click(screen.getByRole('button', { name: /new event/i }))
    expect(screen.getByRole('dialog', { name: /create a new event/i })).toBeInTheDocument()
  })

  it('searches with the chosen filters', async () => {
    renderAs('USER')
    await screen.findByText('Jazz Night')
    await userEvent.type(screen.getByLabelText(/search/i), 'jazz')
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }))
    expect(eventsApi.searchEvents).toHaveBeenLastCalledWith({ q: 'jazz' })
  })

  it('reduces the seats shown after a successful booking', async () => {
    vi.mocked(bookingsApi.bookTickets).mockResolvedValue(makeBooking({ tickets: 2 }))
    renderAs('USER')
    const card = (await screen.findByText('Jazz Night')).closest('article')!
    await userEvent.click(within(card).getByRole('button', { name: 'Book' }))
    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))
    expect(await within(card).findByText('8 seats left')).toBeInTheDocument()
  })

  it('shows an error with a retry button when loading fails', async () => {
    vi.mocked(eventsApi.searchEvents).mockRejectedValueOnce(new Error('Could not reach the server'))
    renderAs('USER')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(await screen.findByText('Jazz Night')).toBeInTheDocument()
  })
})
