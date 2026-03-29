import { useAppStore } from '@/store/useAppStore'

// Reads scroll progress from Zustand (updated by useLenis hook).
// Pure CSS bar — no JS width manipulation needed.
export function ScrollProgress() {
  const progress = useAppStore((s) => s.scrollProgress)

  return (
    <div
      className="scroll-progress"
      style={{ width: `${progress * 100}%` }}
      aria-hidden="true"
    />
  )
}
