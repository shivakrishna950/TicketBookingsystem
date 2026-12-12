import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddSeatsDialog from './AddSeatsDialog'
import * as eventsApi from '../api/events'
import { makeEvent } from '../test/fixtures'

vi.mock('../api/events')

describe('AddSeatsDialog', () => {
  it('adds seats and reports the updated event', async () => {
    const event = makeEvent({ seatsAvailable: 10 })
    vi.mocked(eventsApi.addSeats).mockResolvedValue({ ...event, seatsAvailable: 60 })
    const onSaved = vi.fn()
    render(<AddSeatsDialog event={event} onClose={vi.fn()} onSaved={onSaved} />)

    await userEvent.type(screen.getByLabelText(/seats to add/i), '50')
    expect(screen.getByText(/new total: 60/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /add seats/i }))

    expect(eventsApi.addSeats).toHaveBeenCalledWith(event.id, 50)
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ seatsAvailable: 60 }))
  })

  it('rejects zero or fractional seats', async () => {
    render(<AddSeatsDialog event={makeEvent()} onClose={vi.fn()} onSaved={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(/seats to add/i), '0')
    expect(screen.getByRole('button', { name: /add seats/i })).toBeDisabled()
    await userEvent.clear(screen.getByLabelText(/seats to add/i))
    await userEvent.type(screen.getByLabelText(/seats to add/i), '1.5')
    expect(screen.getByRole('button', { name: /add seats/i })).toBeDisabled()
  })
})
