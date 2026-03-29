import { useRef, useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { motion } from 'framer-motion'
import { COLORS } from '@/lib/constants'

// ============================================================
// PARTICLE NETWORK — Hero background scene
// ============================================================

const PARTICLE_COUNT = 180
const CONNECTION_DISTANCE = 2.8

function ParticleNetwork() {
  const groupRef   = useRef<THREE.Group>(null)
  const pointsRef  = useRef<THREE.Points>(null)
  const linesRef   = useRef<THREE.LineSegments>(null)
  const { mouse }  = useThree()

  // Build geometry once
  const { positions, linePositions } = useMemo(() => {
    const positions: number[] = []
    const pts: THREE.Vector3[] = []

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8
      )
      pts.push(v)
      positions.push(v.x, v.y, v.z)
    }

    // Pre-compute edges between close nodes
    const linePositions: number[] = []
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < CONNECTION_DISTANCE) {
          linePositions.push(
            pts[i].x, pts[i].y, pts[i].z,
            pts[j].x, pts[j].y, pts[j].z
          )
        }
      }
    }
    return { 
      positions: new Float32Array(positions), 
      linePositions: new Float32Array(linePositions) 
    }
  }, [])

  // Disposal cleanup
  useEffect(() => {
    return () => {
      pointsRef.current?.geometry.dispose()
      linesRef.current?.geometry.dispose()
      if (pointsRef.current?.material instanceof THREE.Material) {
        pointsRef.current.material.dispose()
      }
      if (linesRef.current?.material instanceof THREE.Material) {
        linesRef.current.material.dispose()
      }
    }
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      // Slow base rotation
      groupRef.current.rotation.y = t * 0.04
      groupRef.current.rotation.x = t * 0.015
      // Mouse parallax — subtle camera tilt
      groupRef.current.rotation.y += mouse.x * 0.08
      groupRef.current.rotation.x += -mouse.y * 0.05
    }
    // Gentle node breathing
    if (pointsRef.current) {
      const scale = 1 + Math.sin(t * 0.8) * 0.04
      pointsRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group ref={groupRef}>
      {/* Nodes */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={COLORS.three.blue}
          size={0.06}
          sizeAttenuation
          transparent
          opacity={0.8}
        />
      </points>

      {/* Edges */}
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={COLORS.three.blue}
          transparent
          opacity={0.12}
        />
      </lineSegments>
    </group>
  )
}

function HeroScene() {
  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[10, 10, 5]} intensity={1} color={COLORS.three.blue} />
      <pointLight position={[-10, -5, 5]} intensity={0.6} color={COLORS.three.purple} />
      <ParticleNetwork />
      <AdaptiveDpr pixelated />
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          intensity={1.2}
        />
      </EffectComposer>
    </>
  )
}

// ============================================================
// HERO SECTION — text content
// ============================================================

const fadeUp = {
  hidden:  { opacity: 0, y: 30 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

export function Hero() {
  return (
    <section
      id="hero"
      className="relative w-full h-screen flex items-center justify-center overflow-hidden"
    >
      {/* 3D Canvas — fullscreen behind content */}
      <div className="absolute inset-0 z-0">
        <Canvas
          camera={{ position: [0, 0, 8], fov: 60 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <HeroScene />
        </Canvas>
      </div>

      {/* Radial vignette */}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 70% 70% at 50% 50%, transparent 20%, #050510 100%)',
        }}
      />

      {/* Content */}
      <div className="section-content z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Tag pill */}
        <motion.div
          className="flex justify-center mb-8"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.1}
        >
          <span className="tag-pill">Interactive Learning Platform</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="text-hero mb-6"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.25}
        >
          Visualize Algorithms.{' '}
          <span className="gradient-text">Understand</span>
          <br />
          <span className="gradient-text-2">Deeply.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-body max-w-xl mx-auto mb-12"
          style={{ color: 'var(--color-muted)' }}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.4}
        >
          Master Data Structures &amp; Algorithms through interactive 3D
          visualizations. Stop memorizing. Start seeing.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex items-center justify-center gap-4 flex-wrap"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.55}
        >
          <button className="btn-primary" aria-label="Start Learning Free">
            <span>Start Learning Free</span>
            <span>→</span>
          </button>
          <button className="btn-secondary" aria-label="Watch Demo">
            Watch Demo ↗
          </button>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.9}
        >
          <span
            className="text-label"
            style={{ color: 'var(--color-dim)' }}
          >
            scroll to explore
          </span>
          <div
            className="w-px h-10 mx-auto"
            style={{
              background:
                'linear-gradient(to bottom, var(--color-neon-blue), transparent)',
              animation: 'pulse 2s ease-in-out infinite',
            }}
          />
        </motion.div>
      </div>
    </section>
  )
}
