import { useEffect, lazy, Suspense } from 'react'
import { useLenis }   from '@/hooks/useLenis'
import { useCursor }  from '@/hooks/useCursor'
import { Cursor, ScrollProgress, SectionNav } from '@/components/ui'
import { Hero }             from '@/components/sections/Hero'
import { useAppStore }      from '@/store/useAppStore'

// Lazy-load heavy 3D sections — they are code-split into deferred chunks
const DSJourney      = lazy(() => import('@/components/sections/DSJourney').then(m => ({ default: m.DSJourney })))
const Interactive    = lazy(() => import('@/components/sections/Interactive').then(m => ({ default: m.Interactive })))
const LeetcodeVisual = lazy(() => import('@/components/sections/LeetcodeVisual').then(m => ({ default: m.LeetcodeVisual })))
const Features       = lazy(() => import('@/components/sections/FeaturesCTA').then(m => ({ default: m.Features })))
const CTA            = lazy(() => import('@/components/sections/FeaturesCTA').then(m => ({ default: m.CTA })))

// Minimal loading placeholder — dark bg matching the site color
const Placeholder = () => <div style={{ height: '100vh', background: '#050510' }} />

export default function App() {
  // Init smooth scroll + GSAP ScrollTrigger sync
  useLenis()
  // Init custom cursor lerp loop
  useCursor()

  const setLoaded = useAppStore((s) => s.setLoaded)

  useEffect(() => {
    // Mark page as loaded after first paint
    const id = requestAnimationFrame(() => setLoaded())
    return () => cancelAnimationFrame(id)
  }, [setLoaded])

  return (
    <>
      {/* ── Fixed UI layer ── */}
      <Cursor />
      <ScrollProgress />
      <SectionNav />

      {/* ── Page sections ── */}
      <main>
        <Hero />
        <Suspense fallback={<Placeholder />}>
          <DSJourney />
          <Interactive />
          <LeetcodeVisual />
          <Features />
          <CTA />
        </Suspense>
      </main>
    </>
  )
}
