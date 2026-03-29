import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'
import { TWO_SUM_NUMS, TWO_SUM_TARGET, TWO_SUM_STEPS, COLORS } from '@/lib/constants'

gsap.registerPlugin(ScrollTrigger)

// ============================================================
// CACHED MATERIALS — never re-allocated during render
// ============================================================

const MATS = {
  default:  new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: COLORS.three.blue,   emissiveIntensity: 0.15, metalness: 0.7, roughness: 0.2 }),
  blue:     new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: COLORS.three.blue,   emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.1 }),
  cyan:     new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: COLORS.three.cyan,   emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.1 }),
  green:    new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: 0x00ff88,             emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.1 }),
}

// Shared box geometry — one instance for all cubes
const _boxGeo = new THREE.BoxGeometry(1.05, 1.05, 1.05)

// ============================================================
// LEETCODE 3D SCENE — animated array with connection arc
// ============================================================

const stepRef = { current: 0 }

function LeetcodeScene() {
  const groupRef = useRef<THREE.Group>(null)
  const cubeRefs = useRef<THREE.Mesh[]>([])
  const arcMesh  = useRef<THREE.Mesh | null>(null)
  const lastStep = useRef(-1)

  const COUNT    = TWO_SUM_NUMS.length
  const SPACING  = 1.45

  useEffect(() => {
    if (!groupRef.current) return
    const group = groupRef.current

    for (let i = 0; i < COUNT; i++) {
      const mesh = new THREE.Mesh(_boxGeo, MATS.default.clone())
      mesh.position.x = (i - (COUNT - 1) / 2) * SPACING
      group.add(mesh)
      cubeRefs.current[i] = mesh
    }
  }, [])

  useFrame(() => {
    const step = stepRef.current
    if (step === lastStep.current || cubeRefs.current.length === 0) return
    lastStep.current = step

    const cubes = cubeRefs.current
    const s = TWO_SUM_STEPS[step]

    // Reset all to cached default material
    cubes.forEach(c => { c.material = MATS.default })

    // Apply highlights using cached materials
    if ((s.highlight as number[]).length === 2 && step === TWO_SUM_STEPS.length - 1) {
      cubes[(s.highlight as number[])[0]].material = MATS.green
      cubes[(s.highlight as number[])[1]].material = MATS.green
    } else if ((s.highlight as number[]).length >= 1) {
      cubes[(s.highlight as number[])[0]].material = MATS.blue
      if ((s.highlight as number[])[1] !== undefined) cubes[(s.highlight as number[])[1]].material = MATS.cyan
    }

    // Arc between matched pair
    if (groupRef.current) {
      if (arcMesh.current) {
        groupRef.current.remove(arcMesh.current)
        arcMesh.current = null
      }
      if (s.arc) {
        const [ai, bi] = s.arc as [number, number]
        const startX = (ai - (COUNT - 1) / 2) * SPACING
        const endX   = (bi - (COUNT - 1) / 2) * SPACING
        const mid    = (startX + endX) / 2

        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(startX, 0,  0),
          new THREE.Vector3(mid,    2.8, 0),
          new THREE.Vector3(endX,   0,  0)
        )
        // Reduced tube segments: 20 vs 32 = 37% less geometry
        const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.045, 6, false)
        const tubeMat = new THREE.MeshStandardMaterial({
          color: COLORS.three.cyan, emissive: COLORS.three.cyan,
          emissiveIntensity: 0.9, transparent: true, opacity: 0,
        })
        const tube = new THREE.Mesh(tubeGeo, tubeMat)
        groupRef.current.add(tube)
        arcMesh.current = tube

        gsap.to(tubeMat, { opacity: 1, duration: 0.6, ease: 'power2.out' })
      }
    }
  })

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 6, 5]} intensity={1.2} color={COLORS.three.blue} />
      <pointLight position={[0, -4, 4]} intensity={0.8} color={COLORS.three.purple} />
      <group ref={groupRef} />
    </>
  )
}

// ============================================================
// LEETCODE SECTION
// ============================================================

export function LeetcodeVisual() {
  const sectionRef = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)

  const TOTAL = TWO_SUM_STEPS.length

  useEffect(() => {
    const ctx = gsap.context(() => {
      const snapPoints = Array.from({ length: TOTAL }, (_, i) => i / (TOTAL - 1))

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${TOTAL * 120}%`,
        pin: true,
        scrub: 1.5,
        snap: {
          snapTo: snapPoints,
          duration: { min: 0.3, max: 0.6 },
          ease: 'power2.inOut',
        },
        onUpdate: (self) => {
          const s = Math.min(TOTAL - 1, Math.round(self.progress * (TOTAL - 1)))
          stepRef.current = s
          setStep(s)
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const currentStep = TWO_SUM_STEPS[step]

  return (
    <section
      ref={sectionRef}
      id="leetcode"
      className="relative w-full h-screen overflow-hidden"
      style={{ background: 'var(--color-bg-2, #080818)' }}
    >
      {/* Top label */}
      <div className="absolute top-8 left-10 z-10">
        <span className="text-label" style={{ color: 'var(--color-dim)' }}>
          04 · Visual Solver
        </span>
      </div>

      {/* Problem statement card — top center */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
        <div
          className="px-5 py-2 rounded-xl text-code text-sm"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-muted)',
          }}
        >
          Two Sum &nbsp;·&nbsp; Target{' '}
          <span style={{ color: 'var(--color-neon-blue)' }}>{TWO_SUM_TARGET}</span>
        </div>
      </div>

      {/* Step counter — top right */}
      <div className="absolute top-8 right-10 z-10 text-label" style={{ color: 'var(--color-dim)' }}>
        {String(step + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
      </div>

      {/* 3D Canvas — reduced DPR, no Bloom */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <div className="w-full h-2/3">
          <Canvas
            camera={{ position: [0, 1.5, 9], fov: 50 }}
            dpr={[0.75, 1]}
            gl={{ antialias: false, alpha: true }}
            performance={{ min: 0.5 }}
          >
            <LeetcodeScene />
            <AdaptiveDpr pixelated />
          </Canvas>
        </div>
      </div>

      {/* Array index labels */}
      <div className="absolute z-10 flex" style={{
        bottom: '38%',
        left: '50%',
        transform: 'translateX(-50%)',
        gap: '1.05rem',
      }}>
        {TWO_SUM_NUMS.map((num, i) => (
          <div key={i} className="flex flex-col items-center" style={{ width: '1.45rem' }}>
            <span
              className="text-code"
              style={{
                color: (currentStep.highlight as number[]).includes(i)
                  ? 'var(--color-neon-cyan)'
                  : 'var(--color-dim)',
                fontSize: '0.8rem',
                transition: 'color 0.3s ease',
              }}
            >
              {num}
            </span>
            <span className="text-label" style={{ color: 'var(--color-dim)', fontSize: '0.6rem' }}>
              [{i}]
            </span>
          </div>
        ))}
      </div>

      {/* Step info — bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 px-8 pb-8">
        {/* Code line */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`code-${step}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="mb-4"
          >
            <div
              className="inline-block px-4 py-2 rounded-lg text-code text-sm"
              style={{
                background: 'rgba(0,212,255,0.06)',
                border: '1px solid rgba(0,212,255,0.2)',
                color: 'var(--color-neon-blue)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {currentStep.code}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Explanation */}
        <AnimatePresence mode="wait">
          <motion.p
            key={`text-${step}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="text-body max-w-xl"
            style={{ color: 'var(--color-muted)' }}
          >
            {currentStep.text}
          </motion.p>
        </AnimatePresence>

        {/* Step dots */}
        <div className="flex gap-2 mt-4">
          {TWO_SUM_STEPS.map((_, i) => (
            <div
              key={i}
              className="h-1 rounded-full transition-all duration-400"
              style={{
                width: step === i ? '28px' : '6px',
                background: step === i
                  ? 'var(--color-neon-blue)'
                  : 'var(--color-border)',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
