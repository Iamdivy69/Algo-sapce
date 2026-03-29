import { useEffect, useRef } from 'react'

/**
 * useCursor — two-layer custom cursor with lerp lag on the ring.
 *
 * Dot follows the mouse instantly.
 * Ring lerps toward the mouse (creates smooth trailing effect).
 *
 * Interactive elements get a hover state (ring scales up).
 */
export function useCursor() {
  const dotRef  = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const rafRef  = useRef<number>(0)

  // Current real mouse position
  const mx = useRef(0)
  const my = useRef(0)
  // Ring's lerped position
  const rx = useRef(0)
  const ry = useRef(0)

  useEffect(() => {
    // Skip cursor on touch devices — saves a continuous 60fps RAF loop
    if (window.matchMedia('(hover: none)').matches) return

    const dot  = document.getElementById('cursor-dot')  as HTMLDivElement
    const ring = document.getElementById('cursor-ring') as HTMLDivElement
    dotRef.current  = dot
    ringRef.current = ring

    const onMove = (e: MouseEvent) => {
      mx.current = e.clientX
      my.current = e.clientY
    }

    const tick = () => {
      // Lerp ring toward mouse — 0.1 = smooth, 0.2 = snappier
      rx.current += (mx.current - rx.current) * 0.1
      ry.current += (my.current - ry.current) * 0.1

      if (dot) {
        dot.style.transform =
          `translate(calc(${mx.current}px - 50%), calc(${my.current}px - 50%))`
      }
      if (ring) {
        ring.style.transform =
          `translate(calc(${rx.current}px - 50%), calc(${ry.current}px - 50%))`
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    document.addEventListener('mousemove', onMove, { passive: true })
    rafRef.current = requestAnimationFrame(tick)

    // Hover states — any interactive element triggers ring expansion
    const interactives = document.querySelectorAll(
      'a, button, [data-cursor="hover"], .glass-card'
    )
    const onEnter = () => ring?.classList.add('hover')
    const onLeave = () => ring?.classList.remove('hover')
    interactives.forEach((el) => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafRef.current)
      interactives.forEach((el) => {
        el.removeEventListener('mouseenter', onEnter)
        el.removeEventListener('mouseleave', onLeave)
      })
    }
  }, [])
}
