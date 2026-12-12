import { useState, type FormEvent } from 'react'
import type { EventItem } from '../types'
import { addSeats } from '../api/events'
import Modal from './Modal'

interface AddSeatsDialogProps {
  event: EventItem
  onClose: () => void
  onSaved: (event: EventItem) => void
}

/** Admin dialog to release more seats for an event. */
export default function AddSeatsDialog({ event, onClose, onSaved }: AddSeatsDialogProps) {
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const seats = Number(value)
  const valid = value.trim() !== '' && Number.isInteger(seats) && seats >= 1

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!valid) return
    setSaving(true)
    setError(null)
    try {
      onSaved(await addSeats(event.id, seats))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={`Add seats · ${event.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <p className="text-sm text-muted">
          Currently <span className="font-semibold text-fg">{event.seatsAvailable}</span> seats available.
        </p>
        <div>
          <label htmlFor="seats-to-add" className="label">
            Seats to add
          </label>
          <input id="seats-to-add" type="number" min={1} step={1} className="input" value={value} onChange={(e) => setValue(e.target.value)} autoFocus />
          <p className="mt-1 min-h-5 text-sm">
            {value.trim() === '' ? null : valid ? (
              <span className="text-emerald-700 dark:text-emerald-300">New total: {event.seatsAvailable + seats}</span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400">Enter a whole number of at least 1</span>
            )}
          </p>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={!valid || saving}>
            {saving ? 'Adding…' : 'Add seats'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
