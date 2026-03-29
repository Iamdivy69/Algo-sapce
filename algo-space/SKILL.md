# AlgoSpace — DSA 3D Visualizer
# SKILL.md · React + Vite + Tailwind v4 + R3F + GSAP + Framer Motion
# ─────────────────────────────────────────────────────────────────────
# Paste this file at the START of any AI session to build the project
# from scratch without confusion. Works with Claude, Gemini, GPT-4o.
# ─────────────────────────────────────────────────────────────────────

---

## 🧠 PROJECT IDENTITY

| Key | Value |
|---|---|
| **Name** | AlgoSpace |
| **Tagline** | "Visualize Algorithms. Understand Deeply." |
| **Concept** | A journey through data structures in 3D space |
| **Feel** | Futuristic educational observatory — NOT a SaaS dashboard |
| **Theme** | Dark (deep space) · Neon accents · Glassmorphism |

---

## ⚙️ EXACT TECH STACK

```
Framework:      React 19 + Vite 5          (NOT Next.js — pure Vite SPA)
Language:       TypeScript 5.5
Styling:        Tailwind CSS v4             (CSS-first, NO tailwind.config.js)
3D:             React Three Fiber 8 + Drei + @react-three/postprocessing
Scroll:         GSAP 3 + ScrollTrigger + @gsap/react (useGSAP hook)
Animation:      Framer Motion 11 + Motion One (motion package)
State:          Zustand 5
Smooth Scroll:  Lenis 1.1
Fonts:          Syne (display, 800wt) + DM Mono (body/code) — Google Fonts
```

---

## 🚀 QUICK START (run these commands exactly)

```bash
# 1. Scaffold Vite + React + TypeScript
npm create vite@latest algo-space -- --template react-ts
cd algo-space

# 2. Install all dependencies
npm install \
  three @react-three/fiber @react-three/drei @react-three/postprocessing \
  gsap @gsap/react \
  framer-motion motion \
  zustand lenis

npm install -D \
  @types/three \
  @tailwindcss/vite tailwindcss

# 3. Start dev server
npm run dev
```

---

## 📁 COMPLETE FILE STRUCTURE

```
algo-space/
├── index.html                        ← Loads Google Fonts, mounts #root
├── vite.config.ts                    ← Vite + Tailwind v4 plugin + path alias
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── package.json
│
└── src/
    ├── main.tsx                      ← createRoot → <App />
    ├── index.css                     ← @import "tailwindcss" + @theme tokens + base CSS
    ├── App.tsx                       ← Root: useLenis + useCursor + all sections
    │
    ├── store/
    │   └── useAppStore.ts            ← Zustand: activeSection, scrollProgress, activeDS
    │
    ├── hooks/
    │   ├── useLenis.ts               ← Lenis + GSAP ticker sync (call ONCE in App)
    │   ├── useCursor.ts              ← Two-layer cursor lerp loop
    │   └── useInView.ts              ← IntersectionObserver wrapper
    │
    ├── lib/
    │   ├── constants.ts              ← COLORS, ANIM, SECTIONS, DS_INFO, FEATURES
    │   └── three/
    │       └── geometries.ts         ← Factory fns: createArray/LinkedList/Stack/Tree/Graph
    │
    └── components/
        ├── ui/
        │   ├── index.ts              ← Barrel export
        │   ├── Cursor.tsx            ← #cursor-dot + #cursor-ring DOM elements
        │   ├── ScrollProgress.tsx    ← Fixed top bar reading Zustand scrollProgress
        │   ├── SectionNav.tsx        ← Left-edge pill nav, active state from Zustand
        │   └── GlassCard.tsx         ← Glassmorphism card + GSAP 3D tilt on hover
        │
        └── sections/
            ├── Hero.tsx              ← Section 1: particle network + Framer Motion text
            ├── DSJourney.tsx         ← Section 2: scroll-pinned DS morph (array→graph)
            ├── Interactive.tsx       ← Section 3: Stack push/pop + Tree BFS traversal
            ├── LeetcodeVisual.tsx    ← Section 4: Two Sum step-by-step with arc
            └── FeaturesCTA.tsx       ← Section 5: horizontal scroll cards + Section 6: CTA
```

---

## 🎨 DESIGN TOKENS (index.css — NEVER change these values)

```css
@import "tailwindcss";

@theme {
  /* Backgrounds */
  --color-bg:           #050510;
  --color-bg-2:         #080818;

  /* Surfaces */
  --color-surface:      rgba(255,255,255,0.03);
  --color-surface-2:    rgba(255,255,255,0.06);

  /* Neon accents */
  --color-neon-blue:    #00d4ff;
  --color-neon-purple:  #a855f7;
  --color-neon-cyan:    #06ffd4;
  --color-neon-pink:    #f472b6;

  /* Text */
  --color-text:         #f0f0ff;
  --color-muted:        rgba(240,240,255,0.45);
  --color-dim:          rgba(240,240,255,0.2);

  /* Borders */
  --color-border:       rgba(255,255,255,0.07);
  --color-border-glow:  rgba(0,212,255,0.25);

  /* Fonts */
  --font-display:  'Syne', sans-serif;
  --font-mono:     'DM Mono', monospace;
}
```

---

## 🔑 CRITICAL PATTERNS (never deviate from these)

### 1 · GSAP always inside useGSAP, never useEffect

```tsx
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// ✅ CORRECT
useGSAP(() => {
  ScrollTrigger.create({ trigger: ref.current, ... })
}, [])                          // auto-cleanup on unmount

// ❌ WRONG — no cleanup, memory leaks
useEffect(() => {
  gsap.to(el, { ... })
}, [])
```

### 2 · ScrollTrigger scrub is ALWAYS 1.5

```ts
ScrollTrigger.create({
  scrub: 1.5,            // ← never change. 1.5 = smooth lag, no jank
  invalidateOnRefresh: true,
})
```

### 3 · Lenis is connected to GSAP ticker (useLenis.ts — call once in App.tsx)

```ts
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)    // ← critical, prevents tick fighting
```

### 4 · Every R3F Canvas gets dpr cap

```tsx
<Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
  <AdaptiveDpr pixelated />   {/* auto-reduces DPR if FPS drops */}
  ...
</Canvas>
```

### 5 · Three.js geometry built in useEffect, never in render

```tsx
// ✅ CORRECT — build once
useEffect(() => {
  const geo = new THREE.BoxGeometry(1, 1, 1)
  const mesh = new THREE.Mesh(geo, mat)
  groupRef.current?.add(mesh)
  return () => { geo.dispose(); mat.dispose() }   // always dispose
}, [])

// ❌ WRONG — rebuilds every frame
useFrame(() => {
  const geo = new THREE.BoxGeometry(...)  // memory leak
})
```

### 6 · GSAP animations — only transform + opacity

```ts
// ✅ CORRECT — GPU composited
gsap.to(el, { x: 100, y: 50, opacity: 0, scale: 1.1 })

// ❌ WRONG — triggers layout recalc, causes jank
gsap.to(el, { width: '200px', padding: '20px', margin: '10px' })
```

### 7 · Framer Motion for section entry animations

```tsx
// Standard entry animation pattern used across all sections
<motion.div
  initial={{ opacity: 0, y: 24 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.3 }}
  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
>
```

---

## 🧩 THREE.JS GEOMETRY SPECS (from lib/three/geometries.ts)

| Structure | Geometry | Color | Key detail |
|---|---|---|---|
| Array | `BoxGeometry(0.85,0.85,0.85)` × 7 | Blue | Row, spacing 1.35 |
| LinkedList | `SphereGeometry(0.4)` + `CylinderGeometry` arrows | Purple | Arrows between nodes |
| Stack | `BoxGeometry(2.2,0.65,0.8)` × 6 | Blue→Cyan gradient | Stacked vertically |
| Tree | `SphereGeometry(0.28)` recursive | Purple | depth=3, edges as LineSegments |
| Graph | `SphereGeometry(0.22)` × 14 | Cyan | Random edges, LineSegments |

All materials: `MeshStandardMaterial` with `emissive` + `emissiveIntensity: 0.2–0.45`

---

## 📐 SECTION SPECS

| Section ID | Height | Pinned? | Key mechanic |
|---|---|---|---|
| `#hero` | `100vh` | No | Canvas fullscreen bg, Framer Motion text entry |
| `#ds-journey` | `100vh` (pin 400% scroll) | Yes | GSAP ScrollTrigger progress → DSKey, AnimatePresence panel |
| `#interactive` | `auto` (3 subsections) | No | IntersectionObserver fires R3F animations |
| `#leetcode` | `100vh` (pin 600% scroll) | Yes | ScrollTrigger snap, 5 steps, arc TubeGeometry |
| `#features` | `100vh` (pin card-width scroll) | Yes | GSAP translateX track, GlassCard tilt |
| `#cta` | `min-h-screen` | No | Ambient graph bg, Framer Motion whileInView |

---

## 📦 DS JOURNEY PROGRESS MAP

```
progress 0.00 → 0.20 : Array        (blue)
progress 0.20 → 0.40 : Linked List  (purple)
progress 0.40 → 0.60 : Stack        (cyan)
progress 0.60 → 0.80 : Binary Tree  (purple)
progress 0.80 → 1.00 : Graph        (cyan)
```

Implemented via `DS_THRESHOLDS` in `lib/constants.ts`.
The `progressRef` is a plain object (`{ current: 0 }`) — shared between GSAP's onUpdate and `useFrame` without React re-renders.

---

## 🧮 LEETCODE VISUAL — Two Sum

```
nums = [2, 7, 11, 15, 3, 6, 4],  target = 9,  answer = [0, 1]

Step 0: All 7 cubes visible, index labels below
Step 1: Cube[0] highlight blue  → "checking index 0, value = 2"
Step 2: Cube[1] highlight cyan  → "found complement 7 at index 1"
Step 3: TubeGeometry arc drawn between cube[0] and cube[1]
Step 4: Both cubes highlight green → "return [0, 1]"

Arc: THREE.QuadraticBezierCurve3
  start:   cube[0].position
  control: midpoint + Vector3(0, 2.8, 0)
  end:     cube[1].position
  mesh:    TubeGeometry(curve, 32, 0.045, 8)
  reveal:  gsap.to(tubeMat, { opacity: 0→1, duration: 0.6 })
```

ScrollTrigger snap: `snapTo` array of `[0, 0.25, 0.5, 0.75, 1.0]` for 5 steps.

---

## ♿ ACCESSIBILITY + MOBILE

```css
/* Always include in index.css */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* Hide cursor + nav on mobile */
@media (max-width: 768px) {
  .cursor-dot, .cursor-ring { display: none; }
  .section-nav { display: none; }
  body { cursor: auto; }
}
```

---

## ⚡ PERFORMANCE RULES (do not break)

```
✅ dpr={[1, 2]} on every Canvas
✅ <AdaptiveDpr pixelated /> inside every Canvas
✅ Build Three.js geometry in useEffect, dispose on cleanup
✅ Use scrub: 1.5 always — never scrub: true
✅ gsap.ticker.lagSmoothing(0) when using Lenis
✅ Animate only transform + opacity with GSAP (never layout props)
✅ Use @gsap/react useGSAP hook — never raw useEffect for GSAP
✅ Use instanced meshes for >50 repeated objects
✅ Cap postprocessing Bloom intensity < 1.5

❌ Never create geometry inside useFrame
❌ Never use ScrollTrigger without cleanup (ctx.revert())
❌ Never mount multiple Lenis instances
❌ Never import all of drei — tree-shake: import { X } from '@react-three/drei'
❌ Never use inline styles for frequently changing values — use refs
```

---

## 🏁 10-DAY BUILD ORDER

```
Day 1  → Scaffold + vite.config.ts + index.css tokens + App.tsx shell
Day 2  → useLenis + useCursor + Cursor/ScrollProgress/SectionNav UI
Day 3  → lib/constants.ts + lib/three/geometries.ts (all 5 DS factories)
Day 4  → Hero section (ParticleNetwork R3F + Framer Motion text)
Day 5  → DSJourney section (morph + GSAP pin + Zustand panel)
Day 6  → Interactive section (StackScene push/pop + TreeScene BFS)
Day 7  → LeetcodeVisual (scroll snap + arc animation)
Day 8  → Features horizontal scroll + GlassCard tilt
Day 9  → CTA section + ambient graph + social proof
Day 10 → Mobile responsive + reduced-motion + Vercel deploy
```

---

## 🚢 DEPLOY (Vercel)

```bash
npm run build       # outputs to /dist
vercel --prod       # or connect GitHub repo in Vercel dashboard
```

Vite SPA — no server needed. Set framework preset to **Vite** in Vercel.
