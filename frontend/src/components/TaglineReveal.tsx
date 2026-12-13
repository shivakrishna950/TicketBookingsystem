import { useEffect, useMemo, useRef, useState } from 'react'
import { canAnimateOnScroll } from '../lib/motion'

/** Delay between two words lighting up, so they activate one at a time in reading order. */
const STEP_MS = 70

/**
 * Large tagline whose words go from a muted tone to full colour, one by one, as they cross a trigger
 * line 60% down the viewport. Each word is observed on its own; reduced motion shows the final text.
 */
export default function TaglineReveal({ lines, className = '' }: { lines: string[]; className?: string }) {
  // Each word with its position in reading order across all lines.
  const words = useMemo(() => {
    let next = 0
    return lines.map((line) =>
      line
        .split(' ')
        .filter(Boolean)
        .map((text) => ({ text, index: next++ })),
    )
  }, [lines])
  const total = words.reduce((n, line) => n + line.length, 0)
  const animate = useMemo(() => canAnimateOnScroll(), [])
  const [active, setActive] = useState(animate ? 0 : total)
  const activeRef = useRef(animate ? 0 : total)
  const target = useRef(-1)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    if (!animate) return
    const advance = () => {
      if (activeRef.current > target.current) {
        clearInterval(timer.current)
        timer.current = undefined
        return
      }
      activeRef.current += 1
      setActive(activeRef.current)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = wordRefs.current.indexOf(entry.target as HTMLSpanElement)
          observer.unobserve(entry.target)
          target.current = Math.max(target.current, index)
        }
        if (activeRef.current <= target.current && !timer.current) {
          advance()
          timer.current = setInterval(advance, STEP_MS)
        }
      },
      { rootMargin: '0px 0px -40% 0px' },
    )
    wordRefs.current.forEach((el) => el && observer.observe(el))
    return () => {
      observer.disconnect()
      clearInterval(timer.current)
    }
  }, [animate])

  return (
    <h2 aria-label={lines.join(' ')} className={`heading-4 max-w-[680px] md:heading-3 ${className}`}>
      {words.map((line, l) => (
        <span key={l} className="block">
          {line.map(({ text, index }) => (
            <span key={index}>
              <span
                ref={(el) => {
                  wordRefs.current[index] = el
                }}
                data-tagline-word=""
                data-testid="tagline-word"
                data-active={index < active ? 'true' : 'false'}
              >
                {text}
              </span>{' '}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}
