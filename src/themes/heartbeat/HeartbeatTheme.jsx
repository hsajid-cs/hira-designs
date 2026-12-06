import { useCallback, useRef } from 'react'
import './heartbeat.css'
import HeartbeatTrace from './HeartbeatTrace.jsx'

export default function HeartbeatTheme() {
  const year = new Date().getFullYear()
  const heartRef = useRef(null)
  const bpmRef = useRef(null)

  // Called by the trace on every R peak: pulse the heart and jitter the BPM.
  const handleBeat = useCallback(() => {
    const heart = heartRef.current
    if (heart) {
      heart.classList.remove('beat')
      void heart.getBoundingClientRect() // restart the CSS animation
      heart.classList.add('beat')
    }
    if (bpmRef.current) bpmRef.current.textContent = 70 + Math.floor(Math.random() * 5)
  }, [])

  return (
    <main className="page">
      <section className="monitor" role="img" aria-label="Heart monitor showing a steady heartbeat">
        <header className="monitor-bar">
          <span className="brand">HIRA DESIGNS</span>
          <span className="live">
            <i /> LIVE
          </span>
        </header>

        <div className="monitor-body">
          <div className="trace">
            <span className="trace-label">II &nbsp; 25 mm/s</span>
            <HeartbeatTrace onBeat={handleBeat} />
          </div>

          <div className="readouts">
            <div className="readout readout--hr">
              <span className="readout-label">HR</span>
              <span className="readout-value">
                <svg ref={heartRef} className="heart" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 4.2 2.4h2c.6-1.2 2.1-2.4 4.2-2.4 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z" />
                </svg>
                <span ref={bpmRef}>72</span>
                <small>bpm</small>
              </span>
            </div>
            <div className="readout">
              <span className="readout-label">STATUS</span>
              <span className="readout-value amber">BUILDING</span>
            </div>
            <div className="readout">
              <span className="readout-label">LAUNCH</span>
              <span className="readout-value cyan">SOON</span>
            </div>
          </div>
        </div>
      </section>

      <div className="message">
        <h1>
          Our website is <span>coming to life</span>
        </h1>
        <p className="lead">
          Hira Designs is under construction. The pulse is strong &mdash; we&rsquo;re
          putting the finishing touches on something new. Please check back soon.
        </p>
      </div>

      <footer className="footer">&copy; {year} Hira Designs</footer>
    </main>
  )
}
