// ============================================================
// DESIGN CONSTANTS
// All color values mirrored from index.css for use in Three.js
// ============================================================

export const COLORS = {
  // CSS string values (for DOM / Framer Motion)
  bg:          '#050510',
  bg2:         '#080818',
  neonBlue:    '#00d4ff',
  neonPurple:  '#a855f7',
  neonCyan:    '#06ffd4',
  neonPink:    '#f472b6',
  text:        '#f0f0ff',
  muted:       'rgba(240,240,255,0.45)',

  // Hex numbers for Three.js materials
  three: {
    bg:          0x050510,
    blue:        0x00d4ff,
    purple:      0xa855f7,
    cyan:        0x06ffd4,
    pink:        0xf472b6,
    nodeDark:    0x1a1a3a,
    edgeFaint:   0x334466,
  },
} as const

// ============================================================
// ANIMATION CONSTANTS — Never change scrub/ease values
// ============================================================

export const ANIM = {
  // GSAP scrub — smoothing lag. 1.5 = buttery, no jank
  scrub: 1.5,

  // Standard eases
  ease:      'power2.out',
  easeIn:    'power3.in',
  easeOut:   'power3.out',
  easeInOut: 'power2.inOut',
  spring:    'elastic.out(1, 0.5)',

  // Framer Motion spring config
  spring: {
    type: 'spring' as const,
    stiffness: 100,
    damping: 20,
    mass: 0.8,
  },
} as const

// ============================================================
// SECTION IDS — used for ScrollTrigger + nav
// ============================================================

export const SECTIONS = [
  { id: 'hero',        label: '01 · Intro' },
  { id: 'ds-journey',  label: '02 · Structures' },
  { id: 'interactive', label: '03 · Interact' },
  { id: 'leetcode',    label: '04 · Solve' },
  { id: 'features',    label: '05 · Features' },
  { id: 'cta',         label: '06 · Start' },
] as const

export type SectionId = typeof SECTIONS[number]['id']

// ============================================================
// DS JOURNEY — morph progress thresholds (0→1)
// ============================================================

export const DS_THRESHOLDS = {
  array:      [0.00, 0.20],
  linkedlist: [0.20, 0.40],
  stack:      [0.40, 0.60],
  tree:       [0.60, 0.80],
  graph:      [0.80, 1.00],
} as const

export const DS_INFO = {
  array: {
    name: 'Array',
    complexity: 'Access O(1) · Search O(n)',
    description: 'Contiguous memory. Constant-time access by index. The simplest and most fundamental structure.',
    color: COLORS.neonBlue,
  },
  linkedlist: {
    name: 'Linked List',
    complexity: 'Insert O(1) · Access O(n)',
    description: 'Nodes connected by pointers. Dynamic size, efficient insert/delete at the head.',
    color: COLORS.neonPurple,
  },
  stack: {
    name: 'Stack',
    complexity: 'Push/Pop O(1)',
    description: 'Last In First Out. Used in recursion, undo systems, and expression parsing.',
    color: COLORS.neonCyan,
  },
  tree: {
    name: 'Binary Tree',
    complexity: 'Search O(log n)',
    description: 'Hierarchical structure. Each node has at most two children. Foundation of BSTs and heaps.',
    color: COLORS.neonBlue,
  },
  graph: {
    name: 'Graph',
    complexity: 'BFS/DFS O(V + E)',
    description: 'Nodes and edges. Models networks, maps, dependencies. Most general data structure.',
    color: COLORS.neonPurple,
  },
} as const

// ============================================================
// LEETCODE VISUAL — Two Sum steps
// ============================================================

export const TWO_SUM_NUMS = [2, 7, 11, 15, 3, 6, 4]
export const TWO_SUM_TARGET = 9
export const TWO_SUM_ANSWER = [0, 1]

export const TWO_SUM_STEPS = [
  {
    highlight: [] as number[],
    arc: null as [number, number] | null,
    text: 'Given an array of integers, find two indices that add up to the target.',
    code: 'nums = [2, 7, 11, 15, 3, 6, 4]   target = 9',
  },
  {
    highlight: [0],
    arc: null,
    text: 'Start at index 0. Value is 2. We need a complement of 9 − 2 = 7.',
    code: 'complement = target - nums[0] = 9 - 2 = 7',
  },
  {
    highlight: [0, 1],
    arc: null,
    text: 'Check index 1. Value is 7. That\'s exactly the complement we need!',
    code: 'nums[1] === 7  ✓  complement found',
  },
  {
    highlight: [0, 1],
    arc: [0, 1] as [number, number],
    text: 'Indices 0 and 1 sum to the target. Draw the connection.',
    code: 'nums[0] + nums[1] = 2 + 7 = 9  ✓',
  },
  {
    highlight: [0, 1],
    arc: [0, 1] as [number, number],
    text: 'Return the two indices. Problem solved in O(n) with a hash map.',
    code: 'return [0, 1]',
  },
] as const

// ============================================================
// FEATURES CARDS
// ============================================================

export const FEATURES = [
  {
    id: 'f1',
    icon: '⬡',
    title: '3D Visualization',
    description: 'Every data structure rendered in interactive 3D space. Rotate, zoom, and explore.',
    accent: COLORS.neonBlue,
  },
  {
    id: 'f2',
    icon: '⚡',
    title: 'Step Execution',
    description: 'Watch algorithms execute step-by-step. Pause, rewind, and replay any operation.',
    accent: COLORS.neonCyan,
  },
  {
    id: 'f3',
    icon: '🔬',
    title: 'Visual Debugger',
    description: 'See variable states, pointer positions, and memory layout update in real time.',
    accent: COLORS.neonPurple,
  },
  {
    id: 'f4',
    icon: '⌗',
    title: 'LeetCode Integration',
    description: 'Solve LeetCode problems with animated visual hints. See why the solution works.',
    accent: COLORS.neonBlue,
  },
  {
    id: 'f5',
    icon: '◈',
    title: 'Complexity Analysis',
    description: 'Live time/space complexity charts. Watch Big-O curves as your code runs.',
    accent: COLORS.neonCyan,
  },
  {
    id: 'f6',
    icon: '✦',
    title: 'Learn by Building',
    description: 'Construct data structures node by node. Make mistakes safely in visual space.',
    accent: COLORS.neonPurple,
  },
] as const
