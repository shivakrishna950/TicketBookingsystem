import { useEffect, useRef, useState, type AnimationEvent } from 'react'
import { FIRST_VISIT_DELAY_MS, pickAppearance, type Appearance } from '../lib/mascot'

const prefersReducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The kitten itself: an original SVG drawing; blinking and tail wagging are CSS animations in index.css. */
function Kitten() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible drop-shadow-md">
      <path className="mascot-tail" d="M70 82 C 94 80, 97 56, 85 47" fill="none" stroke="#f29a4a" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="50" cy="79" rx="24" ry="17" fill="#f6a254" />
      <ellipse cx="50" cy="83" rx="13" ry="10" fill="#fde7cf" />
      <ellipse cx="39" cy="95" rx="7.5" ry="4.5" fill="#fbc58e" />
      <ellipse cx="61" cy="95" rx="7.5" ry="4.5" fill="#fbc58e" />
      <g className="mascot-head">
        <polygon points="28,36 27,11 47,27" fill="#f6a254" />
        <polygon points="72,36 73,11 53,27" fill="#f6a254" />
        <polygon points="31,31 31,18 42,27" fill="#f9a8c0" />
        <polygon points="69,31 69,18 58,27" fill="#f9a8c0" />
        <circle cx="50" cy="46" r="24" fill="#f6a254" />
        <path d="M44 25 q 6 5 12 0 M42 30 q 8 4 16 0" fill="none" stroke="#e0843a" strokeWidth="2" strokeLinecap="round" />
        <g className="mascot-eye">
          <ellipse cx="41" cy="46" rx="3.4" ry="4.4" fill="#2b2340" />
          <ellipse cx="59" cy="46" rx="3.4" ry="4.4" fill="#2b2340" />
          <circle cx="42.2" cy="44.4" r="1.2" fill="#fff" />
          <circle cx="60.2" cy="44.4" r="1.2" fill="#fff" />
        </g>
        <circle cx="35" cy="54" r="3.6" fill="#f472b6" opacity="0.45" />
        <circle cx="65" cy="54" r="3.6" fill="#f472b6" opacity="0.45" />
        <path d="M47.5 52 h5 l-2.5 3 z" fill="#ec4899" />
        <path d="M50 55 q -2.5 4 -5.5 1.5 M50 55 q 2.5 4 5.5 1.5" fill="none" stroke="#7c2d12" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M30 52 h-9 M30 56 l-8 2 M70 52 h9 M70 56 l8 2" stroke="#7c2d12" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      </g>
    </svg>
  )
}

/**
 * A tiny kitten that now and then peeks up from the bottom of the screen or strolls across it, then leaves.
 * Purely decorative: aria-hidden, ignores the pointer, sits below dialogs and toasts, and never shows for reduced motion.
 */
export default function Mascot() {
  const [current, setCurrent] = useState<Appearance | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const scheduleVisit = (delayMs: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCurrent(pickAppearance()), delayMs)
  }

  useEffect(() => {
    if (prefersReducedMotion()) return
    scheduleVisit(FIRST_VISIT_DELAY_MS)
    return () => clearTimeout(timer.current)
  }, [])

  if (!current) return null

  function onAnimationEnd(e: AnimationEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || !current) return
    setCurrent(null)
    scheduleVisit(current.delayMs)
  }

  const isPeek = current.act === 'peek'
  return (
    <div
      data-mascot={current.act}
      aria-hidden="true"
      onAnimationEnd={onAnimationEnd}
      className={`pointer-events-none fixed bottom-0 z-40 h-20 w-20 sm:h-24 sm:w-24 ${isPeek ? 'mascot-peek' : current.direction === 'right' ? 'mascot-walk-right left-0' : 'mascot-walk-left left-0'}`}
      style={isPeek ? { left: `${current.position}%` } : undefined}
    >
      <div className={isPeek ? 'mascot-look h-full w-full' : 'mascot-hop h-full w-full'}>
        {isPeek && <span className="mascot-heart">♥</span>}
        <Kitten />
      </div>
    </div>
  )
}
