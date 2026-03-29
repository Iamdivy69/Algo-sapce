// Two-layer cursor: dot follows instantly, ring lerps for smooth trail.
// Mount once in App.tsx — this component only renders the DOM elements.
// The lerp loop lives in hooks/useCursor.ts which is also called in App.tsx.
export function Cursor() {
  return (
    <>
      <div id="cursor-dot"  className="cursor-dot"  aria-hidden="true" />
      <div id="cursor-ring" className="cursor-ring" aria-hidden="true" />
    </>
  )
}
