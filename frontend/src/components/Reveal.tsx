import { useEffect, useRef, useState, type ReactNode } from 'react'
import { canAnimateOnScroll } from '../lib/motion'

/** Rises 32px and fades in the first time it scrolls into view (styles in index.css, [data-revealed]). */
export default function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(() => !canAnimateOnScroll())

  useEffect(() => {
    const el = ref.current
    if (revealed || !el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [revealed])

  return (
    <div ref={ref} data-revealed={revealed ? 'true' : 'false'} className={className}>
      {children}
    </div>
  )
}
