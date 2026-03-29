import { useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'
import {
  createArray,
  createLinkedList,
  createStack,
  createTree,
  createGraph,
  createLights,
} from '@/lib/three/geometries'
import { DS_THRESHOLDS, DS_INFO, COLORS } from '@/lib/constants'
import { useAppStore } from '@/store/useAppStore'

gsap.registerPlugin(ScrollTrigger)

// ============================================================
// DS MORPH SCENE — morphs between 5 data structures
// ============================================================

// Shared progress ref — updated by GSAP, read by useFrame
const progressRef = { current: 0 }

type DSKey = keyof typeof DS_THRESHOLDS

function getDSFromProgress(p: number): DSKey {
  for (const [key, [min, max]] of Object.entries(DS_THRESHOLDS) as [DSKey, [number, number]][]) {
    if (p >= min && p < max) return key
  }
  return 'graph'
}

function DSMorphScene() {
  const groupRef = useRef<THREE.Group>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)

  // Build all 5 structure groups — hidden by default
  const structures = useRef<Record<DSKey, THREE.Group>>({} as Record<DSKey, THREE.Group>)
  const currentDS  = useRef<DSKey>('array')

  useEffect(() => {
    if (!groupRef.current) return
    const group = groupRef.current

    structures.current.array      = createArray()
    structures.current.linkedlist = createLinkedList()
    structures.current.stack      = createStack()
    structures.current.tree       = createTree()
    const { group: graphGroup }   = createGraph()
    structures.current.graph      = graphGroup

    // Add all, hide all except array
    Object.entries(structures.current).forEach(([key, g]) => {
      g.visible = key === 'array'
      group.add(g)
    })

    createLights().forEach(l => group.parent?.add(l))

    return () => {
      Object.values(structures.current).forEach(g => {
        g.traverse(obj => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose()
            if (Array.isArray(obj.material)) {
              obj.material.forEach(m => m.dispose())
            } else {
              obj.material.dispose()
            }
          }
        })
      })
    }
  }, [])

  useFrame((state) => {
    const p   = progressRef.current
    const ds  = getDSFromProgress(p)
    const group = groupRef.current
    if (!group) return

    // Switch visible structure
    if (ds !== currentDS.current) {
      Object.entries(structures.current).forEach(([key, g]) => {
        g.visible = key === ds
      })
      currentDS.current = ds
    }

    // Slow ambient rotation
    group.rotation.y = state.clock.elapsedTime * 0.12
  })

  return <group ref={groupRef} />
}

// ============================================================
// DS JOURNEY SECTION
// ============================================================

export function DSJourney() {
  const sectionRef = useRef<HTMLElement>(null)
  const setActiveSection = useAppStore((s) => s.setActiveSection)
  const setSectionProgress = useAppStore((s) => s.setSectionProgress)
  const setActiveDS = useAppStore((s) => s.setActiveDS)
  const activeDS = useAppStore((s) => s.activeDS)

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=400%',
        pin: true,
        scrub: 1.5,
        invalidateOnRefresh: true,
        onEnter: () => setActiveSection('ds-journey'),
        onUpdate: (self) => {
          progressRef.current = self.progress
          setSectionProgress('ds-journey', self.progress)
          setActiveDS(getDSFromProgress(self.progress) as Parameters<typeof setActiveDS>[0])
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [setActiveSection, setSectionProgress, setActiveDS])

  const info = DS_INFO[activeDS]

  return (
    <section
      ref={sectionRef}
      id="ds-journey"
      className="relative w-full h-screen overflow-hidden"
      style={{ background: 'var(--color-bg)' }}
    >
      {/* Canvas — left 60% */}
      <div className="absolute inset-0 z-0">
        <Canvas
          camera={{ position: [0, 0, 7], fov: 55 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.15} />
          <pointLight position={[8, 8, 5]} intensity={1.2} color={COLORS.three.blue} />
          <pointLight position={[-8, -4, 4]} intensity={0.8} color={COLORS.three.purple} />
          <DSMorphScene />
          <AdaptiveDpr pixelated />
          <EffectComposer>
            <Bloom luminanceThreshold={0.25} intensity={0.9} />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Right side info panel */}
      <div className="absolute right-0 top-0 h-full w-full md:w-[38%] z-10 flex items-center pr-12 pl-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDS}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4"
          >
            {/* Label */}
            <span className="text-label" style={{ color: info.color }}>
              Data Structure
            </span>

            {/* Name */}
            <h2
              className="text-section font-display"
              style={{ color: 'var(--color-text)' }}
            >
              {info.name}
            </h2>

            {/* Complexity badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-code"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--color-border)',
                color: info.color,
              }}
            >
              {info.complexity}
            </div>

            {/* Description */}
            <p className="text-body" style={{ color: 'var(--color-muted)' }}>
              {info.description}
            </p>

            {/* Progress dots */}
            <div className="flex gap-2 mt-4">
              {(Object.keys(DS_THRESHOLDS) as DSKey[]).map((ds) => (
                <div
                  key={ds}
                  className="h-1 rounded-full transition-all duration-500"
                  style={{
                    width: activeDS === ds ? '28px' : '6px',
                    background: activeDS === ds ? info.color : 'var(--color-border)',
                  }}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Section label top-left */}
      <div className="absolute top-8 left-10 z-10">
        <span className="text-label" style={{ color: 'var(--color-dim)' }}>
          02 · The Journey
        </span>
      </div>

      {/* Scroll progress strip */}
      <div
        className="absolute bottom-0 left-0 h-[3px] z-10"
        style={{
          width: `${progressRef.current * 100}%`,
          background: `linear-gradient(90deg, ${info.color}, var(--color-neon-purple))`,
          transition: 'width 0.1s linear',
        }}
      />
    </section>
  )
}
