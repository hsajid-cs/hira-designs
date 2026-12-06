// Tower crane scene: the trolley picks a block off the ground and sets it
// on top of the building, on a loop. All motion is CSS (construction.css).

const MAST_ZIGZAG = Array.from({ length: 16 }, (_, i) => `${i % 2 ? 102 : 82},${280 - i * 15}`).join(' ')
const JIB_ZIGZAG = Array.from({ length: 28 }, (_, i) => `${50 + i * 12},${i % 2 ? 50 : 62}`).join(' ')

function Floor({ x = 200, y, className }) {
  return (
    <g className={className}>
      <rect x={x - 40} y={y} width="80" height="24" fill="#3b3d44" stroke="#55585f" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={x - 32 + i * 18}
          y={y + 7}
          width="10"
          height="10"
          fill="#ffc21a"
          opacity={[0.85, 0.35, 0.65, 0.25][(i + Math.round(y / 24)) % 4]}
        />
      ))}
    </g>
  )
}

function Cone({ x }) {
  return (
    <g>
      <polygon points={`${x - 7},280 ${x},258 ${x + 7},280`} fill="#ff7a1a" />
      <polygon points={`${x - 4},270 ${x + 4},270 ${x + 3},266 ${x - 3},266`} fill="#f3f1ea" />
    </g>
  )
}

export default function Crane() {
  return (
    <svg className="scene" viewBox="0 0 420 300" role="img" aria-label="A tower crane lifting a block onto a building">
      <defs>
        <clipPath id="below-jib">
          <rect x="-500" y="70" width="1000" height="300" />
        </clipPath>
      </defs>

      {/* ground */}
      <rect x="0" y="280" width="420" height="20" fill="#232428" />
      <line x1="0" y1="280" x2="420" y2="280" stroke="#3a3b41" strokeWidth="2" />
      <Cone x={30} />
      <Cone x={396} />

      {/* building */}
      <Floor y={256} />
      <Floor y={232} />
      <Floor y={208} />
      <Floor y={184} className="placed-block" />

      {/* block waiting on the ground */}
      <Floor x={320} y={256} className="ground-block" />

      {/* crane */}
      <g className="steel">
        <rect x="82" y="50" width="20" height="230" />
        <polyline points={MAST_ZIGZAG} />
        <rect x="50" y="50" width="330" height="12" />
        <polyline points={JIB_ZIGZAG} />
        <polyline points="82,50 92,18 102,50" />
      </g>
      <line x1="92" y1="18" x2="380" y2="50" stroke="#ffc21a" strokeWidth="1" opacity="0.6" />
      <line x1="92" y1="18" x2="50" y2="50" stroke="#ffc21a" strokeWidth="1" opacity="0.6" />
      <rect x="50" y="62" width="26" height="20" fill="#55585f" />
      <rect x="102" y="62" width="18" height="16" fill="#ffc21a" />
      <rect x="108" y="65" width="9" height="7" fill="#9fd3ff" opacity="0.6" />
      <circle className="beacon" cx="92" cy="15" r="3" fill="#ff3b3b" />
      <circle className="beacon beacon--late" cx="380" cy="47" r="2.5" fill="#ff3b3b" />

      {/* trolley, cable, hook and carried block */}
      <g className="trolley">
        <rect x="-10" y="62" width="20" height="8" fill="#55585f" />
        <g clipPath="url(#below-jib)">
          <g className="hook">
            <rect x="-1" y="-200" width="2" height="292" fill="#9a978e" />
            <rect x="-5" y="92" width="10" height="6" fill="#55585f" />
            <g className="carried">
              <path d="M0 98 L-36 104 M0 98 L36 104" stroke="#9a978e" strokeWidth="1.5" />
              <Floor x={0} y={104} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}
