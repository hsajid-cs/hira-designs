import Crane from './Crane.jsx'
import './construction.css'

function Tape({ position }) {
  const words = Array.from({ length: 10 }, (_, i) => <span key={i}>Under construction</span>)
  return (
    <div className={`tape tape--${position}`} aria-hidden="true">
      <div className="tape-track">
        {words}
        {words}
      </div>
    </div>
  )
}

export default function ConstructionTheme() {
  const year = new Date().getFullYear()

  return (
    <main className="site">
      <Tape position="top" />

      <span className="badge">Hira Designs</span>

      <Crane />

      <div className="message">
        <h1>
          Website <span>under construction</span>
        </h1>
        <p className="lead">
          Our crew is hard at work building the new Hira Designs site. Hard hats
          on &mdash; we&rsquo;ll be open soon.
        </p>
      </div>

      <div className="progress" aria-hidden="true">
        <div className="progress-head">
          <span>BUILD PROGRESS</span>
          <b>72%</b>
        </div>
        <div className="progress-track">
          <div className="progress-fill" />
        </div>
      </div>

      <Tape position="bottom" />

      <footer className="footer">&copy; {year} Hira Designs</footer>
    </main>
  )
}
