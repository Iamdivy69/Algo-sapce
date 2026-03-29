import { motion } from 'framer-motion'

// ============================================================
// HERO BACKGROUND — pure CSS/SVG, zero GPU cost
// ============================================================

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
        {/* ~60 static dots at fixed positions */}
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
        {/* Static connection lines */}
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
      {/* Animated glow orbs — CSS compositor-layer only */}
      <div className="hero-orb hero-orb-1" />
      <div className="hero-orb hero-orb-2" />
    </div>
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
      {/* CSS Background — zero GPU cost */}
      <HeroBackground />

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
          className="text-hero mb-6 leading-[1.1]"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.25}
        >
          <span className="block">Visualize Algorithms.</span>
          <span className="block">
            <span className="gradient-text">Understand </span>
            <span className="gradient-text-2">Deeply.</span>
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-body max-w-xl mx-auto mb-12 text-center"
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
      </div>

      {/* Scroll hint — Moved outside of section-content to fix overlap issue */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20"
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
    </section>
  )
}
