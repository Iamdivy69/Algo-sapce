import * as THREE from 'three'
import { COLORS } from '../constants'

// ============================================================
// SHARED GEOMETRY INSTANCES — created once at module level
// Reusing geometries across all scenes halves vertex data in GPU memory
// ============================================================

const _sphereGeo  = new THREE.SphereGeometry(0.28, 10, 7)   // was 16,16 — 50% fewer triangles
const _largeGeo   = new THREE.SphereGeometry(0.4,  12, 8)   // was 20,20
const _nodeGeo    = new THREE.SphereGeometry(0.22, 10, 6)   // was 14,14
const _boxGeo     = new THREE.BoxGeometry(0.85, 0.85, 0.85)
const _stackBoxGeo = new THREE.BoxGeometry(2.2, 0.65, 0.8)

// ============================================================
// SHARED MATERIAL FACTORIES
// ============================================================

export function nodeMaterial(emissiveColor: number, intensity = 0.2) {
  return new THREE.MeshStandardMaterial({
    color: COLORS.three.nodeDark,
    emissive: emissiveColor,
    emissiveIntensity: intensity,
    metalness: 0.7,
    roughness: 0.2,
  })
}

export function edgeMaterial(color: number, opacity = 0.35) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  })
}

// ============================================================
// ARRAY — row of cubes
// ============================================================

export function createArray(count = 7): THREE.Group {
  const group = new THREE.Group()

  for (let i = 0; i < count; i++) {
    const mat = nodeMaterial(COLORS.three.blue)
    const mesh = new THREE.Mesh(_boxGeo, mat)
    // Center the row
    mesh.position.x = (i - (count - 1) / 2) * 1.35
    group.add(mesh)
  }

  return group
}

// ============================================================
// LINKED LIST — spheres connected by arrow cylinders
// ============================================================

export function createLinkedList(count = 5): THREE.Group {
  const group = new THREE.Group()

  for (let i = 0; i < count; i++) {
    const mat = nodeMaterial(COLORS.three.purple, 0.3)
    const mesh = new THREE.Mesh(_largeGeo, mat)
    mesh.position.x = (i - (count - 1) / 2) * 2.2
    group.add(mesh)

    // Arrow between nodes (except last)
    if (i < count - 1) {
      // Shaft — reduced segments from 8 to 6
      const shaftGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6)
      const shaftMat = new THREE.MeshStandardMaterial({
        color: COLORS.three.purple, transparent: true, opacity: 0.5,
      })
      const shaft = new THREE.Mesh(shaftGeo, shaftMat)
      shaft.rotation.z = Math.PI / 2
      shaft.position.x = (i - (count - 1) / 2) * 2.2 + 1.3
      group.add(shaft)

      // Arrowhead — reduced segments from 8 to 6
      const headGeo = new THREE.ConeGeometry(0.1, 0.3, 6)
      const head = new THREE.Mesh(headGeo, shaftMat.clone())
      head.rotation.z = -Math.PI / 2
      head.position.x = shaft.position.x + 0.65
      group.add(head)
    }
  }

  return group
}

// ============================================================
// STACK — vertically stacked boxes with gradient emissive
// ============================================================

export function createStack(height = 6): THREE.Group {
  const group = new THREE.Group()
  const colorA = new THREE.Color(COLORS.three.blue)
  const colorB = new THREE.Color(COLORS.three.cyan)

  for (let i = 0; i < height; i++) {
    const t = i / (height - 1)
    const emissive = new THREE.Color().lerpColors(colorA, colorB, t)

    const mat = new THREE.MeshStandardMaterial({
      color: COLORS.three.nodeDark,
      emissive,
      emissiveIntensity: 0.25,
      metalness: 0.6,
      roughness: 0.25,
    })

    const mesh = new THREE.Mesh(_stackBoxGeo, mat)
    mesh.position.y = (i - (height - 1) / 2) * 0.85
    group.add(mesh)
  }

  return group
}

// ============================================================
// BINARY TREE — recursive sphere placement
// ============================================================

export function createTree(depth = 3): THREE.Group {
  const group = new THREE.Group()
  const linePoints: THREE.Vector3[] = []

  function addNode(x: number, y: number, d: number, parent: THREE.Vector3 | null) {
    if (d > depth) return

    const mat = nodeMaterial(COLORS.three.purple, 0.35)
    const mesh = new THREE.Mesh(_sphereGeo, mat)
    const pos = new THREE.Vector3(x, y, 0)
    mesh.position.copy(pos)
    group.add(mesh)

    if (parent) {
      linePoints.push(parent.clone(), pos.clone())
    }

    const spread = Math.pow(1.9, depth - d) * 0.9
    addNode(x - spread, y - 1.6, d + 1, pos)
    addNode(x + spread, y - 1.6, d + 1, pos)
  }

  addNode(0, depth * 0.75, 0, null)

  if (linePoints.length > 0) {
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints)
    group.add(new THREE.LineSegments(lineGeo, edgeMaterial(COLORS.three.purple, 0.4)))
  }

  return group
}

// ============================================================
// GRAPH — force-directed node network
// ============================================================

export interface GraphNode {
  position: THREE.Vector3
  velocity: THREE.Vector3
  mesh: THREE.Mesh
}

export function createGraph(nodeCount = 14): { group: THREE.Group; nodes: GraphNode[] } {
  const group = new THREE.Group()
  const nodes: GraphNode[] = []

  // Create nodes at random positions using shared geometry
  for (let i = 0; i < nodeCount; i++) {
    const mat = nodeMaterial(COLORS.three.cyan, 0.45)
    const mesh = new THREE.Mesh(_nodeGeo, mat)
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 7,
      (Math.random() - 0.5) * 4.5,
      (Math.random() - 0.5) * 1.5
    )
    mesh.position.copy(pos)
    group.add(mesh)
    nodes.push({ position: pos, velocity: new THREE.Vector3(), mesh })
  }

  // Random edges
  const edgePoints: THREE.Vector3[] = []
  const edgeSet = new Set<string>()

  nodes.forEach((_, i) => {
    const connections = Math.floor(Math.random() * 2) + 1
    for (let c = 0; c < connections; c++) {
      const j = Math.floor(Math.random() * nodeCount)
      const key = [Math.min(i, j), Math.max(i, j)].join('-')
      if (i !== j && !edgeSet.has(key)) {
        edgeSet.add(key)
        edgePoints.push(nodes[i].position.clone(), nodes[j].position.clone())
      }
    }
  })

  if (edgePoints.length > 0) {
    const lineGeo = new THREE.BufferGeometry().setFromPoints(edgePoints)
    group.add(new THREE.LineSegments(lineGeo, edgeMaterial(COLORS.three.cyan, 0.25)))
  }

  return { group, nodes }
}

// ============================================================
// SHARED AMBIENT LIGHTS (attach to any scene)
// ============================================================

export function createLights(): THREE.Object3D[] {
  const ambient = new THREE.AmbientLight(0xffffff, 0.15)

  const bluePoint = new THREE.PointLight(COLORS.three.blue, 1.2, 20)
  bluePoint.position.set(5, 5, 5)

  const purplePoint = new THREE.PointLight(COLORS.three.purple, 0.8, 20)
  purplePoint.position.set(-5, -3, 3)

  return [ambient, bluePoint, purplePoint]
}
