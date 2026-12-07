import { lazy, Suspense } from 'react'

// "/" is the design whiteboard. The old under-construction screens are kept
// and still open with ?theme=construction or ?theme=heartbeat.
// Each view is its own chunk, so only the chosen view's CSS is loaded.
const Whiteboard = lazy(() => import('./whiteboard/Whiteboard.jsx'))

const THEMES = {
  construction: lazy(() => import('./themes/construction/ConstructionTheme.jsx')),
  heartbeat: lazy(() => import('./themes/heartbeat/HeartbeatTheme.jsx')),
}

export default function App() {
  const requested = new URLSearchParams(window.location.search).get('theme')
  const View = Object.hasOwn(THEMES, requested) ? THEMES[requested] : Whiteboard

  return (
    <Suspense fallback={null}>
      <View />
    </Suspense>
  )
}
