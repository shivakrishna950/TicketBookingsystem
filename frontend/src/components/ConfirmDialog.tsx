import { useState } from 'react'
import Modal from './Modal'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

/** Asks the user to confirm a destructive action and shows any error it raises. */
export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel = 'Go back', onConfirm, onClose }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <p className="body-3 text-soft">{message}</p>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-rose-500/10 p-3 body-6 text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onClose}>
          {cancelLabel}
        </button>
        <button type="button" className="btn-danger" onClick={confirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
