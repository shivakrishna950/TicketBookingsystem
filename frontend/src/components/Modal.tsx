import { useEffect, useId, type ReactNode } from 'react'
import { XIcon } from '@phosphor-icons/react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Accessible dialog: labelled, closes on Escape or backdrop click. */
export default function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fade-in_0.3s_var(--ease-base)_both]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card relative max-h-[90vh] w-full animate-fade-up overflow-y-auto rounded-b-none bg-elevated p-6 shadow-2xl sm:max-w-lg sm:rounded-2xl"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id={titleId} className="heading-6 text-fg">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-muted transition duration-300 hover:bg-subtle hover:text-fg" aria-label="Close">
            <XIcon className="h-4 w-4" weight="bold" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
