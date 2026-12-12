import { useRef, type PointerEvent, type ReactNode } from 'react'
import { tiltFromPointer } from '../lib/tilt'

interface TiltProps {
  children: ReactNode
  /** Largest tilt in degrees. */
  max?: number
  /** Show a soft light reflection that follows the pointer. */
  glare?: boolean
  className?: string
}

/** Only animate for a precise pointer (mouse/trackpad) and when the user hasn't asked for less motion. */
function motionAllowed() {
  if (typeof window.matchMedia !== 'function') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/**
 * Wraps content in a 3D surface that leans toward the pointer.
 * Updates CSS variables directly (no React re-render per mouse move); styling lives in index.css ([data-tilt]).
 */
export default function Tilt({ children, max = 8, glare = true, className = '' }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null)

  function set(x: number, y: number, gx = 50, gy = 50) {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--tilt-x', `${Math.round(x * 100) / 100}deg`)
    el.style.setProperty('--tilt-y', `${Math.round(y * 100) / 100}deg`)
    el.style.setProperty('--glare-x', `${gx}%`)
    el.style.setProperty('--glare-y', `${gy}%`)
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el || !motionAllowed()) return
    const t = tiltFromPointer(e.clientX, e.clientY, el.getBoundingClientRect(), max)
    el.dataset.tilting = 'true'
    set(t.rotateX, t.rotateY, t.glareX, t.glareY)
  }

  function onPointerLeave() {
    const el = ref.current
    if (!el) return
    delete el.dataset.tilting
    set(0, 0)
  }

  return (
    <div ref={ref} data-tilt="" className={className} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      {children}
      {glare && <span className="tilt-glare" aria-hidden="true" />}
    </div>
  )
}
