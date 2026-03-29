# One-Shot Optimization Prompt

Paste this entire prompt to Claude (or any capable LLM) with your codebase attached:

---

## TASK: Performance-optimize and visually polish the algo-space React/Three.js website

The site runs 6+ simultaneous WebGL canvases with post-processing Bloom on each one, causing severe lag on low-end hardware. Apply ALL of the following changes across every file listed.

---

### 1. `src/components/sections/Hero.tsx` — Replace heavy canvas with CSS background

**Problem:** Full-screen Three.js canvas with 180 particles, O(n²) line-connection loop, AND Bloom post-processing running at all times — even when scrolled past.

**Fix:** Replace the entire `<Canvas>` with a pure CSS animated particle network using SVG and CSS animations. Remove `@react-three/fiber`, `@react-three/postprocessing`, `drei`, and `three` imports from this file.

Replace `HeroScene` and its `<Canvas>` wrapper with this CSS-only background:
```tsx
function HeroBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden" style={{ background: '#050510' }}>
      {/* Static SVG particle network — zero GPU cost */}
      <svg
        className="absolute inset-0 w-full h-full opacity-30"
        xmlns="http://www.w3.org/2000/svg"
        style={{ willChange: 'auto' }}
      >
        <defs>
          <radialGradient id="pg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#00d4ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Generate ~60 static dots at random positions using fixed seed positions */}
        {[
          [12,8],[28,15],[45,6],[63,22],[80,10],[92,18],[7,35],[23,42],[38,28],
          [55,38],[72,30],[88,45],[15,55],[30,62],[48,50],[65,58],[82,52],[95,60],
          [5,72],[20,78],[35,68],[52,75],[70,65],[85,72],[10,88],[25,92],[42,85],
          [60,90],[78,82],[90,88],[18,25],[33,32],[50,20],[67,12],[85,28],[3,48],
          [40,45],[57,52],[75,42],[8,60],[44,62],[62,70],[79,58],[96,42],[16,70],
          [31,80],[48,72],[65,78],[83,68],[2,82],[37,88],[55,82],[72,90],[89,78]
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={`${cx}%`}
            cy={`${cy}%`}
            r="1.5"
            fill="#00d4ff"
            opacity={0.4 + (i % 5) * 0.1}
          />
        ))}
        {/* Static connection lines between nearby points */}
        {[
          [12,8,28,15],[28,15,45,6],[45,6,63,22],[63,22,80,10],[80,10,92,18],
          [7,35,23,42],[23,42,38,28],[38,28,55,38],[55,38,72,30],[72,30,88,45],
          [15,55,30,62],[30,62,48,50],[48,50,65,58],[65,58,82,52],
          [5,72,20,78],[20,78,35,68],[35,68,52,75],[52,75,70,65],[70,65,85,72],
          [28,15,23,42],[45,6,38,28],[63,22,55,38],[80,10,72,30],[38,28,30,62],
          [55,38,48,50],[72,30,65,58],[48,50,52,75],[65,58,70,65]
        ].map(([x1,y1,x2,y2], i) => (
          <line
            key={i}
            x1={`${x1}%`} y1={`${y1}%`}
            x2={`${x2}%`} y2={`${y2}%`}
            stroke="#00d4ff"
            strokeWidth="0.5"
            opacity="0.15"
          />
        ))}
      </svg>
      {/* Animated glow orbs — CSS only, compositor-layer only */}
      <div className="hero-orb hero-orb-1" />
      <div className="hero-orb hero-orb-2" />
    </div>
  )
}
```

Add to `src/index.css`:
```css
.hero-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  animation: orbFloat 8s ease-in-out infinite;
  pointer-events: none;
  will-change: transform;
}
.hero-orb-1 {
  width: 600px; height: 600px;
  background: radial-gradient(circle, rgba(0,212,255,0.12) 0%, transparent 70%);
  top: -200px; left: 10%;
  animation-delay: 0s;
}
.hero-orb-2 {
  width: 500px; height: 500px;
  background: radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%);
  bottom: -150px; right: 5%;
  animation-delay: -4s;
}
@keyframes orbFloat {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-30px) scale(1.05); }
}
```

Replace `<HeroScene />` canvas div with `<HeroBackground />`.

---

### 2. `src/components/sections/DSJourney.tsx` — Disable Bloom, reduce DPR, throttle rotation

**Problem:** `EffectComposer` + `Bloom` post-processing on a pinned full-screen canvas is the single most expensive render in the site.

**Changes:**
- Remove `EffectComposer` and `Bloom` imports and usage entirely — delete the entire `<EffectComposer>` block from `DSMorphScene`'s Canvas
- Change `dpr={[1, 2]}` → `dpr={[0.75, 1]}` 
- Change `gl={{ antialias: true }}` → `gl={{ antialias: false }}`
- In `useFrame`, throttle rotation: change `group.rotation.y = state.clock.elapsedTime * 0.12` to only run every other frame using a frame counter ref:
```ts
const frameCount = useRef(0)
// in useFrame:
frameCount.current++
if (frameCount.current % 2 === 0) {
  group.rotation.y = state.clock.elapsedTime * 0.06
}
```
- Add `frameloop="demand"` to the Canvas and manually invalidate on scroll:
  Actually, keep `frameloop="always"` but set `performance={{ min: 0.5 }}` on Canvas to enable adaptive performance.

---

### 3. `src/components/sections/Interactive.tsx` — Lazy-mount canvases, disable Bloom

**Problem:** Two full-screen Three.js canvases (`StackScene` + `TreeScene`) both with `EffectComposer`+`Bloom`, both pre-rendering even before the user scrolls to them.

**Changes:**
- Remove `EffectComposer` and `Bloom` from both canvas instances entirely
- Change `dpr={[1, 2]}` → `dpr={[0.75, 1]}` on both canvases
- Add `gl={{ antialias: false, powerPreference: 'low-power' }}` to both
- Wrap each `<Canvas>` in a conditional: only render when `inView` is true
  ```tsx
  {inView && (
    <Canvas ...>
      {scene === 'stack' ? <StackScene playing={inView} /> : <TreeScene playing={inView} />}
    </Canvas>
  )}
  ```
- In `StackScene` `useFrame`, only lerp blocks when delta is meaningful:
  ```ts
  blocks.current.forEach((b) => {
    const dy = b.targetY - b.mesh.position.y
    if (Math.abs(dy) > 0.001) b.mesh.position.y += dy * 0.1
  })
  ```

---

### 4. `src/components/sections/LeetcodeVisual.tsx` — Disable Bloom, reduce DPR, cap material creation

**Problem:** `EffectComposer`+`Bloom`, DPR up to 2, and new `THREE.MeshStandardMaterial()` instances created every frame in `useFrame`.

**Changes:**
- Remove `EffectComposer` and `Bloom` entirely
- Change `dpr={[1, 2]}` → `dpr={[0.75, 1]}`
- Add `gl={{ antialias: false }}` to Canvas
- **Critical:** The `defaultMat()`, `highlightBlueMat()`, `highlightCyanMat()`, `highlightGreenMat()` functions create new material objects every frame. Cache them outside the component:
  ```ts
  // Outside LeetcodeScene, at module level:
  const MATS = {
    default:  new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: 0x00d4ff, emissiveIntensity: 0.15, metalness: 0.7, roughness: 0.2 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: 0x00d4ff, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.1 }),
    cyan:     new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: 0x06ffd4, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.1 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x1a1a3a, emissive: 0x00ff88, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.1 }),
  }
  ```
  Then in `useFrame`, replace `cubes[i].material = defaultMat()` with `cubes[i].material = MATS.default` etc.

---

### 5. `src/components/sections/FeaturesCTA.tsx` — Remove Three.js canvas from Features section

**Problem:** A `Canvas` with `EffectComposer`+`Bloom` and a rotating `createGraph()` 3D scene inside the Features horizontal-scroll section — while also running GSAP horizontal scroll animation. Double GPU hit.

**Changes:**
- Remove the entire `GraphScene` / `Canvas` component and its import
- Replace it with a pure CSS animated graph illustration (SVG with CSS animation):
  ```tsx
  function AnimatedGraph() {
    return (
      <div className="relative w-full h-64 flex items-center justify-center">
        <svg viewBox="0 0 200 160" className="w-full h-full opacity-60">
          {/* Nodes */}
          {[[100,30],[40,80],[160,80],[20,130],[80,130],[140,130],[180,50]].map(([cx,cy],i) => (
            <circle key={i} cx={cx} cy={cy} r="8" fill="none" stroke="#a855f7" strokeWidth="1.5"
              style={{ animation: `nodePulse ${2 + i*0.3}s ease-in-out infinite`, animationDelay: `${i*0.2}s` }} />
          ))}
          {/* Edges */}
          {[[100,30,40,80],[100,30,160,80],[40,80,20,130],[40,80,80,130],
            [160,80,140,130],[160,80,180,50],[100,30,180,50]].map(([x1,y1,x2,y2],i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#00d4ff" strokeWidth="0.8" opacity="0.4"/>
          ))}
        </svg>
      </div>
    )
  }
  ```
  Add to CSS: `@keyframes nodePulse { 0%,100%{r:8;opacity:0.6} 50%{r:11;opacity:1} }`

---

### 6. `src/components/ui/Cursor.tsx` + `src/hooks/useCursor.ts` — Disable on touch/mobile

**Problem:** A continuous `requestAnimationFrame` loop runs at 60fps purely for cursor lerp, even on mobile where there's no cursor.

**Fix:** In `useCursor.ts`, wrap the entire `useEffect` in a touch-device check:
```ts
useEffect(() => {
  // Skip cursor on touch devices — saves a continuous RAF loop
  if (window.matchMedia('(hover: none)').matches) return
  // ... rest of existing code unchanged
}, [])
```
Also add to `src/index.css`:
```css
@media (hover: none) {
  body { cursor: auto; }
  .cursor-dot, .cursor-ring { display: none; }
}
```

---

### 7. `src/hooks/useLenis.ts` — Reduce Lenis duration for snappier feel on low-end

**Change:** `duration: 1.4` → `duration: 0.9`  
This makes scroll feel more responsive on slow machines. The exponential easing still keeps it smooth.

---

### 8. `src/index.css` — Remove `backdrop-filter` from glass cards

**Problem:** `backdrop-filter: blur(20px)` on every `.glass-card` forces GPU compositor layers and is extremely expensive on integrated graphics.

**Fix:** Replace the glass-card blur with a solid semi-transparent background:
```css
.glass-card {
  background: rgba(11, 11, 26, 0.85);  /* was: var(--color-surface) */
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  /* Remove backdrop-filter and -webkit-backdrop-filter entirely */
  padding: 2rem;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}
```

---

### 9. `src/App.tsx` — Lazy-load heavy sections

**Problem:** All 6 sections import synchronously, including Three.js, GSAP, and postprocessing. This bloats the initial bundle.

**Fix:** Replace static imports for the heavy sections with React.lazy:
```tsx
import { lazy, Suspense } from 'react'
const DSJourney      = lazy(() => import('@/components/sections/DSJourney').then(m => ({ default: m.DSJourney })))
const Interactive    = lazy(() => import('@/components/sections/Interactive').then(m => ({ default: m.Interactive })))
const LeetcodeVisual = lazy(() => import('@/components/sections/LeetcodeVisual').then(m => ({ default: m.LeetcodeVisual })))
const Features       = lazy(() => import('@/components/sections/FeaturesCTA').then(m => ({ default: m.Features })))
const CTA            = lazy(() => import('@/components/sections/FeaturesCTA').then(m => ({ default: m.CTA })))
```
Wrap `<main>` content in `<Suspense fallback={<div style={{height:'100vh',background:'#050510'}} />}>`.
Keep `Hero` as a static import since it loads above the fold.

---

### 10. `src/lib/three/geometries.ts` — Reuse shared BufferGeometry instances

Open the file and for any geometry created inside functions that get called repeatedly (e.g. `SphereGeometry`, `BoxGeometry`, `CylinderGeometry`), hoist them to module-level constants so they're created once and shared:
```ts
// At top of file — shared geometry instances
const _sphereGeo = new THREE.SphereGeometry(0.28, 12, 8)   // was 16,16
const _boxGeo    = new THREE.BoxGeometry(1.05, 1.05, 1.05)
const _nodeGeo   = new THREE.SphereGeometry(0.18, 8, 6)
```
Also reduce sphere segment counts: `SphereGeometry(r, 16, 16)` → `SphereGeometry(r, 12, 8)` throughout. This halves triangle count with no visible difference at these sizes.

---

### 11. `vite.config.ts` — Add build optimizations

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core':  ['three'],
          'three-fiber': ['@react-three/fiber', '@react-three/drei'],
          'gsap':        ['gsap'],
          'framer':      ['framer-motion'],
        }
      }
    },
    target: 'es2020',
    minify: 'esbuild',
  },
  optimizeDeps: {
    include: ['three', '@react-three/fiber', 'gsap', 'framer-motion']
  }
})
```

---

### Summary of what changes and why

| Change | GPU/CPU saving |
|--------|---------------|
| Hero: CSS SVG instead of WebGL canvas | Eliminates 1 full WebGL context + Bloom pass |
| Remove Bloom from all remaining canvases | Bloom = full-screen ping-pong render passes, ~2× render time |
| `dpr={[0.75, 1]}` everywhere | Reduces pixel count by 56% on Retina displays |
| `antialias: false` everywhere | Eliminates MSAA multisampling cost |
| Lazy-mount Interactive canvases | Two canvases only exist when user scrolls to them |
| Cache materials at module level | Stops allocating/GC-ing material objects every frame |
| Remove backdrop-filter blur | Removes GPU compositor overlay on every card |
| Lazy-load section components | Splits Three.js code into deferred chunks |
| Disable cursor RAF on mobile | Removes 60fps loop on devices that don't need it |
| Reduce sphere segments | ~50% less geometry for spherical nodes |

Apply every change. Do not skip any. The visual appearance should remain identical except:
- Hero background is a static SVG network instead of an animated 3D one (acceptable trade-off)
- Glass cards have solid dark background instead of frosted glass blur (negligible visual change)
- 3D geometry is very slightly less round (imperceptible at render size)
