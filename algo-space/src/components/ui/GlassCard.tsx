import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'

interface GlassCardProps {
  children: ReactNode
  className?: string
  tilt?: boolean      // Enable 3D mouse tilt (default: true)
  accentColor?: string
}

export function GlassCard({
  children,
  className = '',
  tilt = true,
  accentColor,
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tilt || !cardRef.current) return
    const el = cardRef.current
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width  / 2) / rect.width
    const y = (e.clientY - rect.top  - rect.height / 2) / rect.height
    gsap.to(el, {
      rotateY: x * 10,
      rotateX: -y * 10,
      transformPerspective: 800,
      duration: 0.4,
      ease: 'power2.out',
    })
  }

  const handleMouseLeave = () => {
    if (!tilt || !cardRef.current) return
    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.5)',
    })
  }

  return (
    <div
      ref={cardRef}
      className={`glass-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="hover"
      style={accentColor ? {
        ['--accent' as string]: accentColor,
      } : undefined}
    >
      {children}
    </div>
  )
}
