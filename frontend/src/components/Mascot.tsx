import { useEffect, useRef, useState, type AnimationEvent } from 'react'
import { FIRST_VISIT_DELAY_MS, pickAppearance, type Appearance } from '../lib/mascot'
import { prefersReducedMotion } from '../lib/motion'


/** The robot itself: an original SVG drawing; antenna, eye scan, chest light and exhaust are CSS animations in index.css. */
function Robot({ walking }: { walking: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible drop-shadow-md">
      {walking && (
        <g className="mascot-puff" fill="#a1a1aa">
          <circle cx="16" cy="84" r="5" />
          <circle cx="7" cy="78" r="3.5" />
        </g>
      )}
      <g className="mascot-antenna">
        <line x1="50" y1="20" x2="50" y2="8" stroke="#52525b" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="7" r="4" fill="#34d399" />
      </g>
      <rect x="40" y="56" width="20" height="6" rx="2" fill="#52525b" />
      <rect x="20" y="18" width="60" height="40" rx="14" fill="#a1a1aa" stroke="#3f3f46" strokeWidth="2" />
      <circle cx="20" cy="38" r="4.5" fill="#52525b" />
      <circle cx="80" cy="38" r="4.5" fill="#52525b" />
      <rect x="28" y="27" width="44" height="19" rx="9.5" fill="#0a0a0a" />
      <g className="mascot-eye">
        <rect x="43" y="32" width="14" height="9" rx="4.5" fill="#34d399" />
        <rect x="45" y="33.5" width="4" height="3" rx="1.5" fill="#d1fae5" />
      </g>
      <path d="M42 51 h16 M42 54 h16" stroke="#52525b" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="27" y="62" width="46" height="26" rx="9" fill="#a1a1aa" stroke="#3f3f46" strokeWidth="2" />
      <circle className="mascot-core" cx="50" cy="74" r="4.5" fill="#34d399" />
      <rect x="17" y="65" width="9" height="16" rx="4.5" fill="#71717a" />
      <rect x="74" y="65" width="9" height="16" rx="4.5" fill="#71717a" />
      <rect x="31" y="88" width="14" height="8" rx="4" fill="#3f3f46" />
      <rect x="55" y="88" width="14" height="8" rx="4" fill="#3f3f46" />
    </svg>
  )
}

/**
 * A tiny iron robot that now and then peeks up from the bottom of the screen or clanks across it, then leaves.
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
        {isPeek && <span className="mascot-heart">✦</span>}
        <Robot walking={!isPeek} />
      </div>
    </div>
  )
}
