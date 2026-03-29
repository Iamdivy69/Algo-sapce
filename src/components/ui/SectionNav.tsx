import { SECTIONS } from '@/lib/constants'
import { useAppStore } from '@/store/useAppStore'

export function SectionNav() {
  const activeSection = useAppStore((s) => s.activeSection)

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className="section-nav" aria-label="Section navigation">
      {SECTIONS.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => scrollTo(id)}
          className={`section-nav-item ${activeSection === id ? 'active' : ''}`}
          aria-label={`Go to ${label}`}
          data-cursor="hover"
        >
          <span className="dot" />
          <span className="label">{label}</span>
        </button>
      ))}
    </nav>
  )
}
