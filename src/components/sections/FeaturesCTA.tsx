import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { FEATURES, COLORS } from '@/lib/constants'
import { GlassCard } from '@/components/ui/GlassCard'
import { createGraph } from '@/lib/three/geometries'

gsap.registerPlugin(ScrollTrigger)

// ============================================================
// FEATURES SECTION — horizontal scroll cards
// ============================================================

export function Features() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef   = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track   = trackRef.current
    if (!section || !track) return

    const ctx = gsap.context(() => {
      const totalScroll = track.scrollWidth - window.innerWidth

      gsap.to(track, {
        x: -totalScroll,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${totalScroll}`,
          pin: true,
          scrub: 1.5,
          invalidateOnRefresh: true,
          onEnter: () => {},
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative overflow-hidden"
      style={{ background: 'var(--color-bg)' }}
    >
      {/* Section label */}
      <div className="absolute top-8 left-10 z-10">
        <span className="text-label" style={{ color: 'var(--color-dim)' }}>
          05 · Features
        </span>
      </div>

      {/* Horizontal track */}
      <div
        ref={trackRef}
        className="flex items-center gap-6 will-change-transform"
        style={{ paddingLeft: '10vw', paddingRight: '10vw' }}
      >
        {/* Intro text card */}
        <div
          className="flex-none flex flex-col justify-center"
          style={{ width: '360px', minHeight: '100vh' }}
        >
          <motion.span
            className="text-label block mb-4"
            style={{ color: 'var(--color-neon-blue)' }}
          >
            Everything you need
          </motion.span>
          <h2 className="text-section font-display mb-4">
            Built for{' '}
            <span className="gradient-text">Deep</span>
            <br />Learning
          </h2>
          <p className="text-body" style={{ color: 'var(--color-muted)' }}>
            Six tools that transform how you understand algorithms.
          </p>
        </div>

        {/* Feature cards */}
        {FEATURES.map((f, i) => (
          <div
            key={f.id}
            className="flex-none"
            style={{ width: '340px', minHeight: '100vh', display: 'flex', alignItems: 'center' }}
          >
            <GlassCard
              className="w-full"
              accentColor={f.accent}
            >
              {/* Icon */}
              <div
                className="text-4xl mb-5 w-14 h-14 flex items-center justify-center rounded-xl"
                style={{
                  background: `${f.accent}15`,
                  border: `1px solid ${f.accent}30`,
                }}
              >
                {f.icon}
              </div>

              {/* Number */}
              <span
                className="text-label block mb-3"
                style={{ color: f.accent }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>

              <h3
                className="font-display text-xl font-bold mb-3"
                style={{ color: 'var(--color-text)' }}
              >
                {f.title}
              </h3>

              <p className="text-body" style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                {f.description}
              </p>
            </GlassCard>
          </div>
        ))}

        {/* Animated CSS graph — replaces heavy WebGL canvas */}
        <div
          className="flex-none flex items-center justify-center"
          style={{ width: '380px', minHeight: '100vh' }}
        >
          <div className="relative w-full h-64 flex items-center justify-center">
            <svg viewBox="0 0 200 160" className="w-full h-full opacity-60">
              {/* Edges */}
              {[[100,30,40,80],[100,30,160,80],[40,80,20,130],[40,80,80,130],
                [160,80,140,130],[160,80,180,50],[100,30,180,50]].map(([x1,y1,x2,y2],i) => (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#00d4ff" strokeWidth="0.8" opacity="0.4"/>
              ))}
              {/* Nodes */}
              {[[100,30],[40,80],[160,80],[20,130],[80,130],[140,130],[180,50]].map(([cx,cy],i) => (
                <circle key={i} cx={cx} cy={cy} r="8" fill="none" stroke="#a855f7" strokeWidth="1.5"
                  style={{ animation: `nodePulse ${2 + i*0.3}s ease-in-out infinite`, animationDelay: `${i*0.2}s` }} />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// CTA GRAPH SCENE — ambient floating graph, no Bloom
// ============================================================

function CTAGraphScene() {
  const groupRef  = useRef<THREE.Group>(null)
  const builtRef  = useRef(false)

  useEffect(() => {
    if (builtRef.current || !groupRef.current) return
    builtRef.current = true

    const { group } = createGraph(14)
    groupRef.current.add(group)
  }, [])

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.elapsedTime
      groupRef.current.rotation.y = t * 0.05
      groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.1
    }
  })

  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[8, 8, 5]} intensity={0.8} color={COLORS.three.purple} />
      <pointLight position={[-8, -4, 4]} intensity={0.6} color={COLORS.three.blue} />
      <group ref={groupRef} />
    </>
  )
}

// ============================================================
// CTA SECTION
// ============================================================

export function CTA() {
  return (
    <section
      id="cta"
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: 'var(--color-bg)' }}
    >
      {/* Background graph — no Bloom, reduced DPR */}
      <div className="absolute inset-0 z-0 opacity-40">
        <Canvas
          camera={{ position: [0, 0, 10], fov: 60 }}
          dpr={[0.75, 1]}
          gl={{ antialias: false, alpha: true }}
          performance={{ min: 0.5 }}
        >
          <CTAGraphScene />
          <AdaptiveDpr pixelated />
        </Canvas>
      </div>

      {/* Radial vignette */}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 60% 60% at 50% 50%, transparent 10%, #050510 80%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <motion.span
          className="text-label block mb-8"
          style={{ color: 'var(--color-neon-purple)' }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          06 · Start Now
        </motion.span>

        <motion.h2
          className="text-hero mb-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          Stop Memorizing.
          <br />
          <span className="gradient-text">Start Understanding.</span>
        </motion.h2>

        <motion.p
          className="text-body mb-12 max-w-lg mx-auto"
          style={{ color: 'var(--color-muted)' }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
        >
          Join thousands of engineers who finally understand DSA — not because
          they memorized patterns, but because they saw them in 3D.
        </motion.p>

        <motion.div
          className="flex items-center justify-center gap-4 flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <button className="btn-primary" aria-label="Begin Your Journey" style={{ padding: '1rem 2.5rem', fontSize: '1rem' }}>
            <span>Begin Your Journey</span>
            <span>→</span>
          </button>
          <button className="btn-secondary" aria-label="View All Structures">
            View All Structures
          </button>
        </motion.div>

        {/* Social proof */}
        <motion.div
          className="mt-16 flex items-center justify-center gap-8 flex-wrap"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.6 }}
        >
          {[
            { num: '12K+', label: 'Active learners' },
            { num: '200+', label: 'Visualizations' },
            { num: '98%', label: 'Clarity rating' },
          ].map(({ num, label }) => (
            <div key={label} className="text-center">
              <div className="font-display text-3xl font-bold gradient-text">
                {num}
              </div>
              <div className="text-label mt-1" style={{ color: 'var(--color-dim)' }}>
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Footer strip */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--color-border-glow), transparent)',
        }}
      />
    </section>
  )
}
