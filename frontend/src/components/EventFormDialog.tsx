import { useState, type FormEvent } from 'react'
import { CATEGORIES, type Category, type EventItem } from '../types'
import { createEvent, removeEventImage, updateEvent, uploadEventImage } from '../api/events'
import { formatCategory } from '../lib/format'
import { toLocalInputValue } from '../lib/dates'
import FormField from './FormField'
import Modal from './Modal'
import ImagePicker from './ImagePicker'

interface EventFormDialogProps {
  /** The event to edit; omit to create a new one. */
  event?: EventItem
  onClose: () => void
  /** Called with the saved event, plus a warning if the event saved but its picture did not. */
  onSaved: (event: EventItem, warning?: string) => void
}

interface FormValues {
  code: string
  name: string
  venue: string
  category: Category
  startsAt: string
  price: string
  seatsAvailable: string
  description: string
}

type Errors = Partial<Record<keyof FormValues, string>>

function initialValues(event?: EventItem): FormValues {
  return {
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? 'CONCERT',
    startsAt: event ? toLocalInputValue(event.startsAt) : '',
    price: event ? String(event.price) : '',
    seatsAvailable: '',
    description: event?.description ?? '',
  }
}

/** Client-side checks mirroring the API rules, so most mistakes are caught before a request. */
function validate(values: FormValues, isEdit: boolean): Errors {
  const errors: Errors = {}
  if (!values.code.trim()) errors.code = 'Event code is required'
  else if (!/^[A-Za-z0-9_-]{2,30}$/.test(values.code.trim())) errors.code = 'Use 2 to 30 letters, numbers, dashes or underscores'
  if (!values.name.trim()) errors.name = 'Name is required'
  if (!values.venue.trim()) errors.venue = 'Venue is required'
  if (!values.startsAt) errors.startsAt = 'Choose a date and time'
  else if (new Date(values.startsAt).getTime() <= Date.now()) errors.startsAt = 'Date must be in the future'
  const price = Number(values.price)
  if (values.price.trim() === '' || Number.isNaN(price)) errors.price = 'Price is required'
  else if (price < 0) errors.price = 'Price cannot be negative'
  if (!isEdit) {
    const seats = Number(values.seatsAvailable)
    if (values.seatsAvailable.trim() === '' || !Number.isInteger(seats) || seats < 0) {
      errors.seatsAvailable = 'Seats must be a whole number of 0 or more'
    }
  }
  return errors
}

/** Admin form to create or edit an event. Seats are only set on creation; afterwards use "Add seats". */
export default function EventFormDialog({ event, onClose, onSaved }: EventFormDialogProps) {
  const isEdit = Boolean(event)
  const [values, setValues] = useState(() => initialValues(event))
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [image, setImage] = useState<string | null>(event?.imageUrl ?? null)
  const imageChanged = image !== (event?.imageUrl ?? null)

  const set = (field: keyof FormValues) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: e.target.value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate(values, isEdit)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload = {
      code: values.code.trim(),
      name: values.name.trim(),
      venue: values.venue.trim(),
      category: values.category,
      startsAt: new Date(values.startsAt).toISOString(),
      price: Number(values.price),
      description: values.description.trim() || undefined,
    }

    setSaving(true)
    setServerError(null)
    try {
      const saved = event ? await updateEvent(event.id, payload) : await createEvent({ ...payload, seatsAvailable: Number(values.seatsAvailable) })
      if (!imageChanged) return onSaved(saved)
      // The event itself is saved at this point; a failed picture upload is reported, not fatal.
      try {
        onSaved(image ? await uploadEventImage(saved.id, image) : await removeEventImage(saved.id))
      } catch (err) {
        onSaved(saved, `The event was saved, but the picture could not be updated: ${(err as Error).message}`)
      }
    } catch (err) {
      setServerError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const inputProps = (field: keyof FormValues) => ({
    id: `event-${field}`,
    className: 'input',
    value: values[field],
    onChange: set(field),
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `event-${field}-error` : undefined,
  })

  return (
    <Modal title={isEdit ? `Edit ${event!.name}` : 'Create a new event'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField id="event-code" label="Event code" error={errors.code} hint="Must be unique, for example CONC-010">
          <input {...inputProps('code')} placeholder="CONC-010" />
        </FormField>
        <FormField id="event-category" label="Category">
          <select {...inputProps('category')}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {formatCategory(c)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="event-name" label="Name" error={errors.name} className="sm:col-span-2">
          <input {...inputProps('name')} />
        </FormField>
        <FormField id="event-venue" label="Venue" error={errors.venue} className="sm:col-span-2">
          <input {...inputProps('venue')} />
        </FormField>
        <FormField id="event-startsAt" label="Date and time" error={errors.startsAt} className="sm:col-span-2">
          <input {...inputProps('startsAt')} type="datetime-local" />
        </FormField>
        <FormField id="event-price" label="Ticket price (₹)" error={errors.price}>
          <input {...inputProps('price')} type="number" min={0} step="0.01" inputMode="decimal" />
        </FormField>
        {isEdit ? (
          <div className="rounded-xl bg-subtle p-3 caption-5 text-muted">
            <p className="caption-4 text-soft">{event!.seatsAvailable} seats available</p>
            Use “Add seats” on the event card to release more.
          </div>
        ) : (
          <FormField id="event-seatsAvailable" label="Seats available" error={errors.seatsAvailable}>
            <input {...inputProps('seatsAvailable')} type="number" min={0} step={1} inputMode="numeric" />
          </FormField>
        )}
        <div className="sm:col-span-2">
          <ImagePicker value={image} onChange={setImage} />
        </div>
        <FormField id="event-description" label="Description (optional)" className="sm:col-span-2">
          <textarea {...inputProps('description')} rows={3} />
        </FormField>

        {serverError && (
          <p role="alert" className="rounded-xl bg-rose-500/10 p-3 body-6 text-rose-700 dark:text-rose-300 sm:col-span-2">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
