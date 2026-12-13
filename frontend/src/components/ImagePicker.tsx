import { useId, useRef, useState, type DragEvent } from 'react'
import { ArrowsClockwiseIcon, ImageSquareIcon, TrashIcon } from '@phosphor-icons/react'
import { assetUrl } from '../api/client'
import { prepareImage, validateImageFile } from '../lib/image'

interface ImagePickerProps {
  /** Current picture: an API image URL, a data URL for a new pick, or null. */
  value: string | null
  onChange: (value: string | null) => void
}

/** Drag-and-drop or click-to-choose picture field with preview. */
export default function ImagePicker({ value, onChange }: ImagePickerProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    const problem = validateImageFile(file)
    if (problem) return setError(problem)
    setError(null)
    setBusy(true)
    try {
      onChange(await prepareImage(file))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    void handleFile(e.dataTransfer.files[0])
  }

  return (
    <div>
      <label htmlFor={inputId} className="label">
        Event picture (optional)
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {value ? (
        <div className="group relative overflow-hidden rounded-xl border border-line">
          <img src={assetUrl(value)} alt="Event picture preview" className="aspect-[16/9] w-full object-cover" />
          <div className="absolute bottom-3 right-3 flex gap-2">
            <button type="button" className="btn-sm border border-black/10 bg-white text-black hover:bg-neutral-200" onClick={() => inputRef.current?.click()}>
              <ArrowsClockwiseIcon className="h-4 w-4" /> Replace
            </button>
            <button type="button" className="btn-sm bg-rose-600 text-white hover:bg-rose-500" onClick={() => onChange(null)} aria-label="Remove picture">
              <TrashIcon className="h-4 w-4" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition duration-300 ${
            busy ? 'animate-pulse border-line-strong bg-subtle' : dragging ? 'border-brand-500 bg-brand-500/10' : 'border-line-strong bg-subtle hover:border-brand-500/60 hover:bg-brand-500/5'
          }`}
        >
          <ImageSquareIcon className="h-6 w-6 text-accent" weight="duotone" />
          <span className="body-4 text-fg">{busy ? 'Preparing picture…' : 'Drop a picture here or click to choose'}</span>
          <span className="caption-5 text-muted">JPEG, PNG or WebP · resized automatically</span>
        </button>
      )}

      {error && (
        <p role="alert" className="mt-2 caption-4 text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  )
}
