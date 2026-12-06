import { lazy, Suspense } from 'react'

// Each theme is its own chunk, so only the chosen theme's CSS is loaded.
const THEMES = {
  construction: lazy(() => import('./themes/construction/ConstructionTheme.jsx')),
  heartbeat: lazy(() => import('./themes/heartbeat/HeartbeatTheme.jsx')),
}

const DEFAULT_THEME = 'construction'

export default function App() {
  const requested = new URLSearchParams(window.location.search).get('theme')
  const Theme = THEMES[requested] ?? THEMES[DEFAULT_THEME]

  return (
    <Suspense fallback={null}>
      <Theme />
    </Suspense>
  )
}
