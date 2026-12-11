/** Static art shown while 3D loads, or when WebGL is unavailable. */

export function HexFallback() {
  const hex = (cx: number, cy: number, r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6
      return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a) * 0.55}`
    }).join(' ')
  const nodes: [number, number, string][] = [
    [1000, 430, '#22d3ee'],
    [1230, 250, '#a855f7'],
    [880, 220, '#3b82f6'],
  ]
  return (
    <svg className="h-full w-full opacity-45 md:opacity-100" viewBox="0 0 1400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="hf-glow">
          <stop offset="0" stopColor="#22d3ee" stopOpacity=".35" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <pattern id="hf-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#22d3ee" strokeOpacity=".08" />
        </pattern>
      </defs>
      <rect y="460" width="1400" height="340" fill="url(#hf-grid)" transform="skewX(-20)" />
      {nodes.map(([x, y], i) =>
        nodes.slice(i + 1).map(([x2, y2], j) => (
          <path key={`${i}-${j}`} className="flow-line" d={`M${x} ${y} Q${(x + x2) / 2} ${Math.min(y, y2) - 120} ${x2} ${y2}`} stroke="#22d3ee" strokeOpacity=".6" fill="none" strokeWidth="2" />
        )),
      )}
      {nodes.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="160" fill="url(#hf-glow)" />
          <polygon points={hex(x, y, 120)} fill="#0b1630" stroke={c} strokeWidth="2.5" />
          {[-50, -15, 20, 55].map((dx, k) => (
            <rect key={k} x={x + dx - 14} y={y - 22 + (k % 2) * 16} width="28" height="28" rx="4" fill="#3b82f6" fillOpacity=".8" stroke="#93c5fd" strokeOpacity=".6" />
          ))}
          <circle cx={x} cy={y - 90} r="22" fill="none" stroke={c} strokeWidth="3" />
        </g>
      ))}
    </svg>
  )
}

export function RackFallback() {
  return (
    <svg className="h-full w-full" viewBox="0 0 500 500" aria-hidden="true">
      <defs>
        <radialGradient id="rf-g">
          <stop offset="0" stopColor="#22d3ee" stopOpacity=".25" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="250" cy="250" r="220" fill="url(#rf-g)" />
      <ellipse cx="250" cy="420" rx="190" ry="34" fill="none" stroke="#22d3ee" strokeOpacity=".6" />
      {[130, 210, 290].map((x, i) => (
        <g key={x}>
          <rect x={x} y={110 + (i === 1 ? -20 : 0)} width="80" height={i === 1 ? 300 : 270} rx="6" fill="#0a1226" stroke="#22d3ee" strokeOpacity=".5" />
          {Array.from({ length: i === 1 ? 9 : 8 }, (_, u) => (
            <g key={u}>
              <rect x={x + 8} y={124 + u * 31 + (i === 1 ? -20 : 0)} width="64" height="22" rx="3" fill="#111d38" />
              <circle cx={x + 16} cy={135 + u * 31 + (i === 1 ? -20 : 0)} r="3" fill={['#22d3ee', '#34d399', '#a855f7'][(u + i) % 3]} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

export function GlobeFallback() {
  return (
    <svg className="h-full w-full" viewBox="0 0 500 500" aria-hidden="true">
      <defs>
        <radialGradient id="gf-a" cx=".4" cy=".35">
          <stop offset="0" stopColor="#0f2a55" />
          <stop offset="1" stopColor="#050b1a" />
        </radialGradient>
      </defs>
      <circle cx="250" cy="250" r="190" fill="url(#gf-a)" stroke="#22d3ee" strokeOpacity=".35" />
      {[-60, -30, 0, 30, 60].map((l) => (
        <ellipse key={l} cx="250" cy={250 + l * 2.6} rx={190 * Math.cos((l * Math.PI) / 180)} ry={22 * Math.cos((l * Math.PI) / 180)} fill="none" stroke="#5eead4" strokeOpacity=".25" />
      ))}
      {[0, 35, 70, 105, 140].map((r) => (
        <ellipse key={r} cx="250" cy="250" rx={190 * Math.abs(Math.cos((r * Math.PI) / 180))} ry="190" fill="none" stroke="#5eead4" strokeOpacity=".2" />
      ))}
      {[[330, 210], [160, 180], [190, 320], [340, 330]].map(([x, y], i) => (
        <path key={i} className="flow-line" d={`M285 235 Q${(285 + x) / 2} ${Math.min(235, y) - 70} ${x} ${y}`} stroke={i % 2 ? '#a855f7' : '#22d3ee'} fill="none" strokeWidth="2" />
      ))}
      <circle cx="285" cy="235" r="7" fill="#fb923c" />
    </svg>
  )
}
