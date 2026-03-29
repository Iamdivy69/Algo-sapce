import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAppStore } from '@/store/useAppStore'

gsap.registerPlugin(ScrollTrigger)

/**
 * useLenis — sets up Lenis smooth scroll and syncs it
 * with GSAP ScrollTrigger so both work at the same time.
 *
 * Call once in App.tsx — never call twice.
 */
export function useLenis() {
  const setScrollProgress = useAppStore((s) => s.setScrollProgress)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      // Exponential ease — fast start, smooth deceleration
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    })

    // Update scroll progress in global store
    lenis.on('scroll', ({ progress }: { progress: number }) => {
      setScrollProgress(progress)
      ScrollTrigger.update()
    })

    // Connect Lenis to GSAP ticker — critical for ScrollTrigger sync
    const ticker = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0) // Prevent GSAP lag compensation fighting Lenis

    return () => {
      lenis.destroy()
      gsap.ticker.remove(ticker)
    }
  }, [setScrollProgress])
}
