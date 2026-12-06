import { useEffect, useRef } from 'react'

const BEAT_SECONDS = 60 / 72 // 72 bpm
const SWEEP_PX_PER_SEC = 240 // how fast the trace moves across the screen
const GAP_PX = 36 // erased gap ahead of the sweep, like a real monitor
const R_PEAK_PHASE = 0.29
const COLOR = '#39ff88'

const gauss = (x, mu, sigma) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma))

// One heartbeat (P wave, QRS complex, T wave) as a function of phase 0..1
function waveform(phase) {
  return (
    0.1 * gauss(phase, 0.12, 0.025) -
    0.12 * gauss(phase, 0.26, 0.008) +
    1.0 * gauss(phase, R_PEAK_PHASE, 0.011) -
    0.28 * gauss(phase, 0.32, 0.01) +
    0.22 * gauss(phase, 0.52, 0.045)
  )
}

export default function HeartbeatTrace({ onBeat }) {
  const canvasRef = useRef(null)
  const onBeatRef = useRef(onBeat)

  useEffect(() => {
    onBeatRef.current = onBeat
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let samples = new Float32Array(0) // y value per x pixel, NaN = blank
    let travelled = 0 // total px swept since start
    let lastBeat = -1
    let lastTime = performance.now()
    let raf = 0

    const yAt = (t) => {
      const phase = (t / BEAT_SECONDS) % 1
      return height * 0.62 - waveform(phase) * height * 0.5
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 2
      ctx.lineJoin = 'round'
      ctx.strokeStyle = COLOR
      ctx.shadowColor = COLOR
      ctx.shadowBlur = 8
      ctx.beginPath()
      let penDown = false
      for (let x = 0; x < samples.length; x++) {
        const y = samples[x]
        if (Number.isNaN(y)) {
          penDown = false
          continue
        }
        if (penDown) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
        penDown = true
      }
      ctx.stroke()

      if (!reduceMotion && samples.length) {
        const hx = Math.floor(travelled) % samples.length
        const hy = samples[hx]
        if (!Number.isNaN(hy)) {
          ctx.beginPath()
          ctx.arc(hx, hy, 3.5, 0, Math.PI * 2)
          ctx.fillStyle = '#e4fff0'
          ctx.shadowBlur = 18
          ctx.fill()
        }
      }
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      samples = new Float32Array(Math.max(1, Math.ceil(width))).fill(NaN)
      travelled = 0
      if (reduceMotion) {
        for (let x = 0; x < samples.length; x++) samples[x] = yAt(x / SWEEP_PX_PER_SEC)
        draw()
      }
    }

    const frame = (now) => {
      const dt = Math.min(now - lastTime, 100) / 1000
      lastTime = now
      const from = Math.floor(travelled)
      travelled += dt * SWEEP_PX_PER_SEC
      const to = Math.floor(travelled)
      const len = samples.length

      for (let x = from + 1; x <= to; x++) {
        const t = x / SWEEP_PX_PER_SEC
        samples[x % len] = yAt(t)
        const beat = Math.floor(t / BEAT_SECONDS - R_PEAK_PHASE)
        if (beat > lastBeat) {
          lastBeat = beat
          onBeatRef.current?.()
        }
      }
      for (let g = 1; g <= GAP_PX; g++) samples[(to + g) % len] = NaN

      draw()
      raf = requestAnimationFrame(frame)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (!reduceMotion) raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" />
}
