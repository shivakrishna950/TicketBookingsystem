import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventFormDialog from './EventFormDialog'
import * as eventsApi from '../api/events'
import { ApiError } from '../api/client'
import { makeEvent } from '../test/fixtures'
import * as imageLib from '../lib/image'

vi.mock('../api/events')
vi.mock('../lib/image', async (importOriginal) => ({
  ...(await importOriginal<typeof imageLib>()),
  prepareImage: vi.fn().mockResolvedValue('data:image/jpeg;base64,AAAA'),
}))

const futureLocal = (() => {
  const d = new Date(Date.now() + 7 * 86_400_000)
  d.setSeconds(0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
})()

async function fillValidForm() {
  await userEvent.type(screen.getByLabelText(/event code/i), 'ROCK-9')
  await userEvent.type(screen.getByLabelText(/^name/i), 'Rock Night')
  await userEvent.type(screen.getByLabelText(/venue/i), 'Arena')
  await userEvent.selectOptions(screen.getByLabelText(/category/i), 'SPORTS')
  await userEvent.type(screen.getByLabelText(/date and time/i), futureLocal)
  await userEvent.type(screen.getByLabelText(/ticket price/i), '799')
  await userEvent.type(screen.getByLabelText(/seats available/i), '150')
}

describe('EventFormDialog', () => {
  it('creates an event from the form', async () => {
    const created = makeEvent()
    vi.mocked(eventsApi.createEvent).mockResolvedValue(created)
    const onSaved = vi.fn()
    render(<EventFormDialog onClose={vi.fn()} onSaved={onSaved} />)

    await fillValidForm()
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))

    expect(eventsApi.createEvent).toHaveBeenCalledWith({
      code: 'ROCK-9',
      name: 'Rock Night',
      venue: 'Arena',
      category: 'SPORTS',
      startsAt: new Date(futureLocal).toISOString(),
      price: 799,
      seatsAvailable: 150,
      description: undefined,
    })
    expect(onSaved).toHaveBeenCalledWith(created)
  })

  it('validates required and numeric fields before calling the API', async () => {
    render(<EventFormDialog onClose={vi.fn()} onSaved={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(/ticket price/i), '-5')
    await userEvent.type(screen.getByLabelText(/seats available/i), '2.5')
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))

    expect(screen.getByText('Event code is required')).toBeInTheDocument()
    expect(screen.getByText('Price cannot be negative')).toBeInTheDocument()
    expect(screen.getByText('Seats must be a whole number of 0 or more')).toBeInTheDocument()
    expect(eventsApi.createEvent).not.toHaveBeenCalled()
  })

  it('shows a duplicate-code error from the server', async () => {
    vi.mocked(eventsApi.createEvent).mockRejectedValue(new ApiError('An event with code "ROCK-9" already exists', 409))
    render(<EventFormDialog onClose={vi.fn()} onSaved={vi.fn()} />)

    await fillValidForm()
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('An event with code "ROCK-9" already exists')
  })

  it('edits an existing event without a seats field', async () => {
    const event = makeEvent({ name: 'Old' })
    vi.mocked(eventsApi.updateEvent).mockResolvedValue({ ...event, name: 'New' })
    render(<EventFormDialog event={event} onClose={vi.fn()} onSaved={vi.fn()} />)

    expect(screen.queryByLabelText(/seats available/i)).not.toBeInTheDocument()
    const name = screen.getByLabelText(/^name/i)
    expect(name).toHaveValue('Old')
    await userEvent.clear(name)
    await userEvent.type(name, 'New')
    await userEvent.click(screen.getByRole('button', { name: /save changes/i }))

    expect(eventsApi.updateEvent).toHaveBeenCalledWith(event.id, expect.objectContaining({ name: 'New', code: event.code }))
    expect(vi.mocked(eventsApi.updateEvent).mock.calls[0][1]).not.toHaveProperty('seatsAvailable')
  })

  it('uploads the chosen picture after creating the event', async () => {
    const created = makeEvent({ id: 'new-id' })
    const withPicture = { ...created, imageUrl: '/api/events/new-id/image?v=1' }
    vi.mocked(eventsApi.createEvent).mockResolvedValue(created)
    vi.mocked(eventsApi.uploadEventImage).mockResolvedValue(withPicture)
    const onSaved = vi.fn()
    render(<EventFormDialog onClose={vi.fn()} onSaved={onSaved} />)

    await fillValidForm()
    await userEvent.upload(screen.getByLabelText(/event picture/i), new File(['x'], 'p.png', { type: 'image/png' }))
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))

    expect(eventsApi.uploadEventImage).toHaveBeenCalledWith('new-id', 'data:image/jpeg;base64,AAAA')
    expect(onSaved).toHaveBeenCalledWith(withPicture)
  })

  it('removes the picture when the admin clears it while editing', async () => {
    const event = makeEvent({ imageUrl: '/api/events/evt-1/image?v=1' })
    vi.mocked(eventsApi.updateEvent).mockResolvedValue(event)
    vi.mocked(eventsApi.removeEventImage).mockResolvedValue({ ...event, imageUrl: null })
    render(<EventFormDialog event={event} onClose={vi.fn()} onSaved={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: /remove picture/i }))
    await userEvent.click(screen.getByRole('button', { name: /save changes/i }))

    expect(eventsApi.removeEventImage).toHaveBeenCalledWith(event.id)
    expect(eventsApi.uploadEventImage).not.toHaveBeenCalled()
  })

  it('does not touch the picture when it was not changed', async () => {
    const event = makeEvent({ imageUrl: '/api/events/evt-1/image?v=1' })
    vi.mocked(eventsApi.updateEvent).mockResolvedValue(event)
    render(<EventFormDialog event={event} onClose={vi.fn()} onSaved={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: /save changes/i }))

    expect(eventsApi.uploadEventImage).not.toHaveBeenCalled()
    expect(eventsApi.removeEventImage).not.toHaveBeenCalled()
  })
})
