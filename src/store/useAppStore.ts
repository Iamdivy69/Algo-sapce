import { create } from 'zustand'

interface AppStore {
  // Active section id
  activeSection: string
  // Overall page scroll 0→1
  scrollProgress: number
  // Per-section scroll progress 0→1
  sectionProgress: Record<string, number>
  // Page loaded (used for intro animation)
  isLoaded: boolean
  // DS Journey current structure label
  activeDS: 'array' | 'linkedlist' | 'stack' | 'tree' | 'graph'
  // Interactive section current step index
  activeInteractiveStep: number

  setActiveSection: (s: string) => void
  setScrollProgress: (p: number) => void
  setSectionProgress: (id: string, p: number) => void
  setLoaded: () => void
  setActiveDS: (ds: AppStore['activeDS']) => void
  setActiveInteractiveStep: (step: number) => void
}

export const useAppStore = create<AppStore>((set) => ({
  activeSection: 'hero',
  scrollProgress: 0,
  sectionProgress: {},
  isLoaded: false,
  activeDS: 'array',
  activeInteractiveStep: 0,

  setActiveSection: (activeSection) => set({ activeSection }),

  setScrollProgress: (scrollProgress) => set({ scrollProgress }),

  setSectionProgress: (id, p) =>
    set((s) => ({
      sectionProgress: { ...s.sectionProgress, [id]: p },
    })),

  setLoaded: () => set({ isLoaded: true }),

  setActiveDS: (activeDS) => set({ activeDS }),

  setActiveInteractiveStep: (activeInteractiveStep) =>
    set({ activeInteractiveStep }),
}))
