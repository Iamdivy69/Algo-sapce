import { useEffect } from 'react'
import { useLenis }   from '@/hooks/useLenis'
import { useCursor }  from '@/hooks/useCursor'
import { Cursor, ScrollProgress, SectionNav } from '@/components/ui'
import { Hero }             from '@/components/sections/Hero'
import { DSJourney }        from '@/components/sections/DSJourney'
import { Interactive }      from '@/components/sections/Interactive'
import { LeetcodeVisual }   from '@/components/sections/LeetcodeVisual'
import { Features, CTA }    from '@/components/sections/FeaturesCTA'
import { useAppStore }      from '@/store/useAppStore'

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
        <DSJourney />
        <Interactive />
        <LeetcodeVisual />
        <Features />
        <CTA />
      </main>
    </>
  )
}
