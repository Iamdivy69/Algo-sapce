import { useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { motion } from 'framer-motion'
import { COLORS } from '@/lib/constants'
import { useInView } from '@/hooks/useInView'

// ============================================================
// STACK SCENE — push / pop animation
// ============================================================

interface StackBlock {
  id: number
  mesh: THREE.Mesh
  targetY: number
}

function StackScene({ playing }: { playing: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const blocks   = useRef<StackBlock[]>([])
  const nextId   = useRef(0)
  const hasInit  = useRef(false)

  const BLOCK_H  = 0.65
  const BLOCK_W  = 2.2
  const GAP      = 0.08

  const colorA = new THREE.Color(COLORS.three.blue)
  const colorB = new THREE.Color(COLORS.three.cyan)

  const buildBlock = (yTarget: number, idx: number): StackBlock => {
    const t   = idx / 5
    const col = new THREE.Color().lerpColors(colorA, colorB, t)
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1a1a3a,
      emissive: col,
      emissiveIntensity: 0.3,
      metalness: 0.6,
      roughness: 0.2,
    })
    const geo  = new THREE.BoxGeometry(BLOCK_W, BLOCK_H, 0.8)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(0, yTarget + 6, 0) // Start above, animate down
    groupRef.current?.add(mesh)
    return { id: nextId.current++, mesh, targetY: yTarget }
  }

  // Build initial 4 blocks when playing starts
  useEffect(() => {
    if (!playing || hasInit.current || !groupRef.current) return
    hasInit.current = true

    for (let i = 0; i < 4; i++) {
      const yTarget = (i - 1.5) * (BLOCK_H + GAP)
      const block   = buildBlock(yTarget, i)
      blocks.current.push(block)
    }

    // Auto push/pop demo loop
    const demo = async () => {
      await new Promise(r => setTimeout(r, 1200))
      // Push
      const topY = (blocks.current.length - 1.5) * (BLOCK_H + GAP)
      const newB = buildBlock(topY, blocks.current.length)
      blocks.current.push(newB)

      await new Promise(r => setTimeout(r, 1800))
      // Pop — animate top block out
      const top = blocks.current[blocks.current.length - 1]
      if (top) {
        gsap.to(top.mesh.position, { y: 8, duration: 0.5, ease: 'power2.in' })
        gsap.to((top.mesh.material as THREE.MeshStandardMaterial), {
          opacity: 0, duration: 0.4, delay: 0.2,
          onComplete: () => {
            groupRef.current?.remove(top.mesh)
            blocks.current.pop()
          }
        })
      }
    }

    let isMounted = true
    const interval = setInterval(() => {
      if (isMounted) demo()
    }, 3600)
    demo()

    return () => {
      isMounted = false
      clearInterval(interval)
      // Dispose blocks
      blocks.current.forEach(b => {
        b.mesh.geometry.dispose()
        if (b.mesh.material instanceof THREE.Material) b.mesh.material.dispose()
      })
      blocks.current = []
    }
  }, [playing])

  useFrame(() => {
    // Only lerp if delta is meaningful — avoid micro-work
    blocks.current.forEach((b) => {
      const dy = b.targetY - b.mesh.position.y
      if (Math.abs(dy) > 0.001) b.mesh.position.y += dy * 0.1
    })
    if (groupRef.current) groupRef.current.rotation.y += 0.005
  })

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color={COLORS.three.blue} />
      <pointLight position={[-5, -3, 3]} intensity={0.6} color={COLORS.three.cyan} />
      <group ref={groupRef} />
    </>
  )
}

// ============================================================
// TREE SCENE — BFS traversal highlight
// ============================================================

interface TreeNode {
  mesh: THREE.Mesh
  children: TreeNode[]
  depth: number
}

// Module-level cached geometry — 8 segments vs 16 = 50% fewer triangles
const _nodeGeo = new THREE.SphereGeometry(0.28, 10, 7)

// Module-level cached materials — never re-allocated
const _defaultMat = new THREE.MeshStandardMaterial({
  color: 0x1a1a3a, emissive: 0xa855f7, emissiveIntensity: 0.2,
  metalness: 0.6, roughness: 0.3,
})
const _highlightMat = new THREE.MeshStandardMaterial({
  color: 0x1a1a3a, emissive: 0x06ffd4, emissiveIntensity: 0.8,
  metalness: 0.5, roughness: 0.2,
})

function TreeScene({ playing }: { playing: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const nodesRef = useRef<TreeNode[]>([])
  const built    = useRef(false)
  const DEPTH = 3

  const buildTree = (
    x: number,
    y: number,
    d: number,
    parent: THREE.Vector3 | null,
    linePoints: THREE.Vector3[]
  ): TreeNode => {
    const mesh = new THREE.Mesh(_nodeGeo, _defaultMat.clone())
    mesh.position.set(x, y, 0)
    groupRef.current?.add(mesh)

    if (parent) {
      linePoints.push(parent.clone(), new THREE.Vector3(x, y, 0))
    }

    const node: TreeNode = { mesh, children: [], depth: d }
    nodesRef.current.push(node)

    if (d < DEPTH) {
      const spread = Math.pow(1.9, DEPTH - d) * 0.85
      node.children.push(buildTree(x - spread, y - 1.55, d + 1, mesh.position.clone(), linePoints))
      node.children.push(buildTree(x + spread, y - 1.55, d + 1, mesh.position.clone(), linePoints))
    }

    return node
  }

  useEffect(() => {
    if (!playing || built.current || !groupRef.current) return
    built.current = true

    const linePoints: THREE.Vector3[] = []
    buildTree(0, DEPTH * 0.75, 0, null, linePoints)

    if (linePoints.length > 0) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints)
      const lineMat = new THREE.LineBasicMaterial({
        color: COLORS.three.purple, transparent: true, opacity: 0.35,
      })
      groupRef.current.add(new THREE.LineSegments(lineGeo, lineMat))
    }

    let isMounted = true
    const bfsOrder = [...nodesRef.current]
    const animate = async () => {
      for (const node of bfsOrder) {
        if (!isMounted) return
        node.mesh.material = _highlightMat
        await new Promise(r => setTimeout(r, 280))
      }
      if (!isMounted) return
      await new Promise(r => setTimeout(r, 600))
      // Reset
      nodesRef.current.forEach(n => { n.mesh.material = _defaultMat })
      if (isMounted) animate() // loop
    }
    
    const timeoutId = setTimeout(() => {
      if (isMounted) animate()
    }, 800)

    return () => {
      isMounted = false
      clearTimeout(timeoutId)
      // Dispose nodes
      nodesRef.current.forEach(n => {
        n.mesh.geometry.dispose()
        if (n.mesh.material instanceof THREE.Material) n.mesh.material.dispose()
      })
      nodesRef.current = []
    }
  }, [playing])

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2
    }
  })

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color={COLORS.three.purple} />
      <pointLight position={[-5, -3, 3]} intensity={0.7} color={COLORS.three.blue} />
      <group ref={groupRef} />
    </>
  )
}

// ============================================================
// INTERACTIVE SECTION — split layout cards
// ============================================================

interface InteractiveCardProps {
  title: string
  label: string
  description: string
  complexity: string
  scene: 'stack' | 'tree'
  reverse?: boolean
}

function InteractiveCard({
  title, label, description, complexity, scene, reverse = false
}: InteractiveCardProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })

  return (
    <div ref={ref} className={`flex flex-col ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'} gap-0 min-h-screen items-stretch`}>
      {/* Canvas pane — only mounted when visible */}
      <motion.div
        className="flex-1 relative min-h-[50vh] md:min-h-screen"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 1 }}
      >
        {inView && (
          <Canvas
            camera={{ position: [0, 0, 6], fov: 55 }}
            dpr={[0.75, 1]}
            gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
            style={{ background: 'transparent' }}
            performance={{ min: 0.5 }}
          >
            {scene === 'stack'
              ? <StackScene playing={inView} />
              : <TreeScene  playing={inView} />
            }
            <AdaptiveDpr pixelated />
          </Canvas>
        )}

        {/* Subtle edge gradient */}
        <div
          className={`absolute inset-y-0 ${reverse ? 'left-0' : 'right-0'} w-24 pointer-events-none z-10`}
          style={{
            background: `linear-gradient(${reverse ? 'to right' : 'to left'}, var(--color-bg), transparent)`,
          }}
        />
      </motion.div>

      {/* Text pane */}
      <motion.div
        className="flex-1 flex items-center px-10 md:px-16 py-16"
        style={{ background: 'var(--color-bg)' }}
        initial={{ opacity: 0, x: reverse ? -40 : 40 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <div className="max-w-md flex flex-col gap-5">
          <span className="text-label" style={{ color: 'var(--color-neon-blue)' }}>
            {label}
          </span>
          <h3 className="text-section font-display">{title}</h3>
          <div
            className="text-code px-3 py-1.5 rounded-lg inline-block"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-neon-cyan)',
            }}
          >
            {complexity}
          </div>
          <p className="text-body" style={{ color: 'var(--color-muted)' }}>
            {description}
          </p>

          {/* Operation hint */}
          <div
            className="glass-card mt-2 text-code"
            style={{ color: 'var(--color-dim)', fontSize: '0.8rem' }}
          >
            {scene === 'stack' ? (
              <>
                <span style={{ color: 'var(--color-neon-blue)' }}>push(x)</span>
                {' → adds to top  ·  '}
                <span style={{ color: 'var(--color-neon-cyan)' }}>pop()</span>
                {' → removes from top'}
              </>
            ) : (
              <>
                <span style={{ color: 'var(--color-neon-purple)' }}>BFS</span>
                {' level-by-level  ·  '}
                <span style={{ color: 'var(--color-neon-blue)' }}>DFS</span>
                {' depth-first traversal'}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// ============================================================
// EXPORT
// ============================================================

export function Interactive() {
  return (
    <section id="interactive" style={{ background: 'var(--color-bg)' }}>
      {/* Section header */}
      <div className="text-center py-24 px-6">
        <motion.span
          className="text-label block mb-4"
          style={{ color: 'var(--color-neon-purple)' }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          03 · Interactive
        </motion.span>
        <motion.h2
          className="text-section font-display"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          Watch Structures{' '}
          <span className="gradient-text-2">Come Alive</span>
        </motion.h2>
      </div>

      <InteractiveCard
        title="Stack"
        label="Last In First Out"
        description="Blocks push in from above and pop off the top. The classic LIFO structure behind every recursive call, undo operation, and browser history."
        complexity="push O(1) · pop O(1) · peek O(1)"
        scene="stack"
      />

      <div className="divider mx-16" />

      <InteractiveCard
        title="Binary Tree"
        label="Hierarchical Structure"
        description="Watch BFS sweep level by level — cyan highlights propagate outward from the root. Every search engine, file system, and database index relies on trees."
        complexity="insert O(log n) · search O(log n)"
        scene="tree"
        reverse
      />
    </section>
  )
}
