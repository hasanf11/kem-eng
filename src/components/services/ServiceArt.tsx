import type { CSSProperties, ReactNode } from 'react'

/**
 * Decorative line illustration for each discipline, drawn in the discipline colour.
 * Used in the open space of the service page heroes and on the services cards.
 */
export function ServiceArt({
  code,
  color,
  className,
  backdrop = true,
}: {
  code: string
  color: string
  className?: string
  backdrop?: boolean
}) {
  const art = ART[code] ?? ART.ES
  const id = `sa-${code.toLowerCase()}`
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ ['--sa' as string]: color } as CSSProperties}
    >
      <defs>
        <radialGradient id={`${id}-bg`}>
          <stop offset="0" stopColor={color} stopOpacity="0.18" />
          <stop offset="0.7" stopColor={color} stopOpacity="0.04" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-dots`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.1" fill={color} stroke="none" opacity="0.35" />
        </pattern>
      </defs>
      {backdrop && (
        <g>
          <circle cx="200" cy="200" r="196" fill={`url(#${id}-bg)`} stroke="none" />
          <circle cx="200" cy="200" r="168" fill={`url(#${id}-dots)`} stroke="none" opacity="0.6" />
          <circle cx="200" cy="200" r="168" strokeOpacity="0.18" strokeWidth={1.5} />
          <circle cx="200" cy="200" r="188" strokeOpacity="0.12" strokeWidth={1.5} strokeDasharray="2 10" className="sa-spin-slow" />
        </g>
      )}
      {art(color)}
      <style>{STYLE}</style>
    </svg>
  )
}

const STYLE = `
.sa-flow{stroke-dasharray:10 14;animation:sa-flow 2.2s linear infinite}
.sa-spin{transform-box:fill-box;transform-origin:center;animation:sa-spin 2.6s linear infinite}
.sa-spin-slow{transform-box:fill-box;transform-origin:center;animation:sa-spin 60s linear infinite}
.sa-pulse{animation:sa-pulse 2.4s ease-in-out infinite}
.sa-drop{animation:sa-drop 1.8s ease-in infinite}
.sa-sway{animation:sa-sway 6s ease-in-out infinite}
.sa-flicker{transform-box:fill-box;transform-origin:50% 100%;animation:sa-flicker 1.2s ease-in-out infinite}
.sa-needle{animation:sa-needle 4s ease-in-out infinite}
.sa-rise{animation:sa-rise 3.2s ease-out infinite}
.sa-scan{animation:sa-scan 5s ease-in-out infinite}
@keyframes sa-flow{to{stroke-dashoffset:-48}}
@keyframes sa-spin{to{transform:rotate(360deg)}}
@keyframes sa-pulse{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes sa-drop{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(54px);opacity:0}}
@keyframes sa-sway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes sa-flicker{0%,100%{transform:scale(1,1)}50%{transform:scale(.94,1.08)}}
@keyframes sa-needle{0%,100%{transform:rotate(-35deg)}55%{transform:rotate(40deg)}}
@keyframes sa-rise{0%{transform:translateY(10px);opacity:0}30%{opacity:.8}100%{transform:translateY(-34px);opacity:0}}
@keyframes sa-scan{0%,100%{transform:translate(0,0)}50%{transform:translate(70px,40px)}}
@media (prefers-reduced-motion: reduce){svg *{animation:none!important}}
`

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` })
const origin = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` })

const ART: Record<string, (c: string) => ReactNode> = {
  /* HVAC: air handling fan, cold air leaving the unit. */
  HV: (c) => (
    <g>
      <rect x="92" y="112" width="176" height="176" rx="26" fill={c} fillOpacity="0.06" />
      <circle cx="180" cy="200" r="70" strokeOpacity="0.5" />
      <circle cx="180" cy="200" r="58" strokeOpacity="0.2" strokeWidth={2} />
      <g className="sa-spin" fill={c} fillOpacity="0.22">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M180 200 C 186 172, 210 150, 228 162 C 222 180, 204 196, 180 200 Z" transform={`rotate(${a} 180 200)`} />
        ))}
        <circle cx="180" cy="200" r="12" fill={c} fillOpacity="0.9" />
      </g>
      {[124, 140, 260, 276].map((y) => (
        <line key={y} x1="104" x2="122" y1={y} y2={y} strokeOpacity="0.4" strokeWidth={2} />
      ))}
      {[160, 200, 240].map((y, i) => (
        <path key={y} d={`M276 ${y} q 18 -10 36 0 t 36 0`} className="sa-flow" strokeOpacity={0.85} style={delay(i * 0.4)} />
      ))}
      <g transform="translate(316 104)" strokeWidth={2.5}>
        <line x1="0" y1="-20" x2="0" y2="20" />
        <line x1="-17" y1="-10" x2="17" y2="10" />
        <line x1="-17" y1="10" x2="17" y2="-10" />
        <path d="M-5 -15 L0 -10 L5 -15 M-5 15 L0 10 L5 15" />
      </g>
    </g>
  ),

  /* Plumbing: roof tank feeding a pipe run, valve and a running tap over a basin. */
  PL: (c) => (
    <g>
      <rect x="60" y="66" width="112" height="72" rx="12" fill={c} fillOpacity="0.1" />
      <path d="M74 104 q 12 -7 24 0 t 24 0 t 24 0 t 24 0" strokeOpacity="0.55" strokeWidth={2} className="sa-pulse" />
      <path d="M80 138 V150 M152 138 V150" strokeWidth={4} />
      <path d="M116 138 V196 H300 V236" strokeWidth={16} strokeOpacity="0.28" />
      <path d="M116 138 V196 H300 V236" className="sa-flow" strokeWidth={3} />
      {[116, 300].map((x) => (
        <rect key={x} x={x - 13} y="183" width="26" height="26" rx="6" fill="#0b1220" strokeWidth={2.5} />
      ))}
      <g>
        <path d="M206 186 V160" strokeWidth={4} />
        <circle cx="206" cy="148" r="17" fill={c} fillOpacity="0.15" />
        <path d="M189 148 H223 M206 131 V165" strokeWidth={2.5} />
        <rect x="194" y="186" width="24" height="20" rx="4" fill="#0b1220" strokeWidth={2.5} />
      </g>
      <path d="M300 236 V246 H252 Q 240 246 240 258 V264" strokeWidth={14} strokeOpacity="0.55" />
      <path d="M300 236 V246 H252 Q 240 246 240 258 V264" strokeWidth={2.5} />
      <rect x="290" y="222" width="34" height="10" rx="5" fill={c} fillOpacity="0.5" />
      <line x1="240" y1="272" x2="240" y2="318" className="sa-flow" strokeWidth={4} style={{ animationDuration: '0.9s' }} />
      <circle cx="240" cy="280" r="4.5" fill={c} stroke="none" className="sa-drop" />
      <circle cx="240" cy="280" r="4.5" fill={c} stroke="none" className="sa-drop" style={delay(0.9)} />
      <path d="M172 314 H308 L294 346 Q 290 352 282 352 H198 Q 190 352 186 346 Z" fill={c} fillOpacity="0.14" />
      <path d="M204 328 q 12 5 24 0 t 24 0 t 24 0" strokeOpacity="0.55" strokeWidth={2} className="sa-pulse" />
    </g>
  ),

  /* Firefighting: sprinkler head spraying over a flame. */
  FF: (c) => (
    <g>
      <line x1="96" y1="78" x2="304" y2="78" strokeOpacity="0.45" />
      <path d="M200 78 V116" strokeWidth={10} strokeOpacity="0.5" />
      <path d="M186 116 H214 L208 146 H192 Z" fill={c} fillOpacity="0.15" />
      <ellipse cx="200" cy="132" rx="4" ry="8" fill={c} fillOpacity="0.6" stroke="none" />
      <path d="M200 146 V158 M168 162 H232" />
      {[-60, -36, -12, 12, 36, 60].map((dx, i) => (
        <line key={dx} x1="200" y1="166" x2={200 + dx * 2.1} y2="252" className="sa-flow" strokeWidth={2.5} strokeOpacity={0.9} style={delay(i * 0.15)} />
      ))}
      {[150, 186, 222, 252].map((x, i) => (
        <circle key={x} cx={x} cy="200" r="3.5" fill={c} stroke="none" className="sa-drop" style={delay(i * 0.35)} />
      ))}
      <g className="sa-flicker">
        <path
          d="M200 266 C 232 292, 246 316, 230 340 C 220 354, 180 354, 170 340 C 156 316, 176 298, 188 280 C 190 296, 198 302, 206 306 C 210 290, 207 278, 200 266 Z"
          fill={c}
          fillOpacity="0.2"
        />
        <path d="M200 312 C 214 322, 216 334, 208 342 C 202 348, 194 346, 190 340 C 186 330, 196 324, 200 312 Z" fill={c} fillOpacity="0.55" stroke="none" />
      </g>
      <line x1="130" y1="352" x2="270" y2="352" strokeOpacity="0.4" />
    </g>
  ),

  /* Electrical: distribution board feeding a lamp. */
  EL: (c) => (
    <g>
      <rect x="66" y="104" width="112" height="196" rx="12" fill={c} fillOpacity="0.07" />
      <path d="M118 120 L104 146 H122 L110 172" strokeWidth={3} fill="none" />
      {[192, 224, 256].map((y) => (
        <g key={y}>
          {[84, 112, 140].map((x, i) => (
            <g key={x}>
              <rect x={x} y={y} width="20" height="22" rx="3" strokeWidth={2} />
              <rect x={x + 6} y={y + (i % 2 ? 11 : 4)} width="8" height="7" rx="1" fill={c} stroke="none" className={i === 1 ? 'sa-pulse' : undefined} />
            </g>
          ))}
        </g>
      ))}
      <path d="M178 150 H240 V96 H292 V128" strokeWidth={10} strokeOpacity="0.14" />
      <path d="M178 150 H240 V96 H292 V128" className="sa-flow" />
      <circle cx="292" cy="182" r="62" fill={c} fillOpacity="0.12" stroke="none" className="sa-pulse" />
      <path d="M278 128 H306 V146 H278 Z M280 152 H304" strokeWidth={2.5} />
      <path d="M282 152 V164 C 262 172, 256 190, 258 200 C 260 222, 278 236, 292 236 C 306 236, 324 222, 326 200 C 328 190, 322 172, 302 164 V152 Z" fill={c} fillOpacity="0.18" />
      <path d="M284 164 V190 L280 200 L286 206 L292 196 L298 206 L304 200 L300 190 V164" strokeWidth={2} />
      {[-50, -25, 0, 25, 50].map((a) => (
        <line key={a} x1="292" y1="250" x2="292" y2="262" transform={`rotate(${a} 292 188)`} strokeWidth={2.5} className="sa-pulse" />
      ))}
      <path d="M90 330 H310" strokeOpacity="0.3" strokeDasharray="4 8" />
    </g>
  ),

  /* Low current: CCTV camera, wifi and a data network. */
  LC: (c) => (
    <g>
      <rect x="56" y="196" width="12" height="58" rx="3" fill={c} fillOpacity="0.2" />
      <g className="sa-sway" style={origin(132, 226)}>
        <path d="M68 226 H132 V196" strokeWidth={4} />
        <g transform="rotate(-12 160 170)">
          <rect x="96" y="146" width="132" height="50" rx="12" fill={c} fillOpacity="0.12" />
          <path d="M90 140 H238" strokeWidth={3} />
          <rect x="228" y="154" width="24" height="34" rx="5" fill={c} fillOpacity="0.25" />
          <circle cx="114" cy="171" r="5" fill={c} stroke="none" className="sa-pulse" />
          <path d="M252 152 L340 120 M252 190 L340 222" strokeOpacity="0.25" strokeWidth={2} strokeDasharray="3 7" />
        </g>
      </g>
      {[18, 34, 50].map((r, i) => (
        <path key={r} d={`M${300 - r} ${92 - r * 0.2} A ${r} ${r} 0 0 1 ${300 + r} ${92 - r * 0.2}`} className="sa-pulse" style={delay(i * 0.3)} transform={`translate(0 ${r * 0.6})`} />
      ))}
      <circle cx="300" cy="110" r="5" fill={c} stroke="none" />
      <path d="M110 330 L200 290 L290 330 M200 290 V350 M110 330 H290" strokeOpacity="0.45" strokeWidth={2} />
      <path d="M110 330 L200 290 L290 330" className="sa-flow" strokeWidth={2} />
      {[
        [110, 330],
        [200, 290],
        [290, 330],
        [200, 350],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="11" fill="#0b1220" />
          <circle cx={x} cy={y} r="5" fill={c} stroke="none" className="sa-pulse" style={delay(i * 0.5)} />
        </g>
      ))}
    </g>
  ),

  /* BMS: sensors on every floor reporting to one controller. */
  BM: (c) => (
    <g>
      <path d="M120 340 V108 L170 82 L220 108 V340" fill={c} fillOpacity="0.07" />
      {[140, 180, 220, 260, 300].map((y) => (
        <line key={y} x1="120" y1={y} x2="220" y2={y} strokeOpacity="0.35" strokeWidth={2} />
      ))}
      <line x1="90" y1="340" x2="250" y2="340" />
      {[160, 200, 240, 280, 320].map((y, i) => (
        <g key={y}>
          <rect x="136" y={y - 8} width="20" height="12" rx="2" strokeOpacity="0.4" strokeWidth={2} />
          <circle cx="204" cy={y - 2} r="5" fill={c} stroke="none" className="sa-pulse" style={delay(i * 0.35)} />
          <path d={`M210 ${y - 2} H${246 + i * 6} V210 H264`} strokeOpacity="0.45" strokeWidth={2} />
          <path d={`M210 ${y - 2} H${246 + i * 6} V210 H264`} className="sa-flow" strokeWidth={2} style={delay(i * 0.3)} />
        </g>
      ))}
      <circle cx="306" cy="210" r="42" fill={c} fillOpacity="0.1" />
      <path d="M278 226 A 32 32 0 1 1 334 226" strokeWidth={2.5} strokeOpacity="0.6" />
      <g className="sa-needle" style={origin(306, 214)}>
        <line x1="306" y1="214" x2="306" y2="186" strokeWidth={3} />
      </g>
      <circle cx="306" cy="214" r="5" fill={c} stroke="none" />
      <rect x="290" y="232" width="32" height="10" rx="3" fill={c} fillOpacity="0.35" stroke="none" />
    </g>
  ),

  /* Special systems: medical gas and LPG cylinders, manifold, gauge and steam. */
  SP: (c) => (
    <g>
      {[110, 170].map((x) => (
        <g key={x}>
          <path d={`M${x - 26} 168 a 26 26 0 0 1 52 0 V330 a 8 8 0 0 1 -8 8 H${x - 18} a 8 8 0 0 1 -8 -8 Z`} fill={c} fillOpacity="0.1" />
          <path d={`M${x - 26} 196 H${x + 26}`} strokeOpacity="0.45" strokeWidth={2} />
          <rect x={x - 9} y="124" width="18" height="18" rx="3" />
          <path d={`M${x} 124 V108`} strokeWidth={4} />
        </g>
      ))}
      <path d="M110 108 H262 V160" strokeWidth={10} strokeOpacity="0.14" />
      <path d="M110 108 H262 V160" className="sa-flow" />
      <circle cx="262" cy="200" r="40" fill={c} fillOpacity="0.1" />
      {[-60, -30, 0, 30, 60].map((a) => (
        <line key={a} x1="262" y1="166" x2="262" y2="174" transform={`rotate(${a} 262 200)`} strokeWidth={2} />
      ))}
      <g className="sa-needle" style={origin(262, 200)}>
        <line x1="262" y1="200" x2="262" y2="172" strokeWidth={3} />
      </g>
      <circle cx="262" cy="200" r="5" fill={c} stroke="none" />
      <path d="M262 240 V286 H316" strokeWidth={8} strokeOpacity="0.3" />
      {[296, 316, 336].map((x, i) => (
        <path key={x} d={`M${x} 270 q -10 -14 0 -28 t 0 -28`} strokeWidth={2.5} className="sa-rise" style={delay(i * 0.7)} />
      ))}
    </g>
  ),

  /* Engineering services: a coordinated BIM model with dimensions. */
  ES: (c) => (
    <g>
      <path d="M200 96 L300 154 L200 212 L100 154 Z" fill={c} fillOpacity="0.14" />
      <path d="M100 154 V272 L200 330 V212 M300 154 V272 L200 330" />
      <path d="M100 272 L200 330 L300 272 V154 L200 212 L100 154 Z" fill={c} fillOpacity="0.05" stroke="none" />
      {[0.33, 0.66].map((t) => (
        <g key={t} strokeOpacity="0.35" strokeWidth={1.5}>
          <path d={`M100 ${154 + 118 * t} L200 ${212 + 118 * t} L300 ${154 + 118 * t}`} />
          <path d={`M${100 + 100 * t} ${154 + 58 * t} L${200 + 100 * t} ${96 + 58 * t}`} />
          <path d={`M${200 - 100 * t} ${96 + 58 * t} L${300 - 100 * t} ${154 + 58 * t}`} />
        </g>
      ))}
      <path d="M150 183 V301 M250 183 V301" strokeOpacity="0.25" strokeWidth={1.5} strokeDasharray="4 6" />
      <path d="M128 200 H178 V250" className="sa-flow" strokeWidth={2.5} />
      <path d="M222 250 V220 L272 191" className="sa-flow" strokeWidth={2.5} style={delay(0.6)} />
      <g strokeWidth={1.8} strokeOpacity="0.7">
        <path d="M84 160 V278 M78 160 H90 M78 278 H90" />
        <path d="M106 350 L206 352 M200 346 L206 352 L200 358" strokeOpacity="0.5" />
      </g>
      <g className="sa-scan">
        <circle cx="140" cy="140" r="14" strokeWidth={2} />
        <path d="M140 118 V128 M140 152 V162 M118 140 H128 M152 140 H162" strokeWidth={2} />
        <circle cx="140" cy="140" r="3" fill={c} stroke="none" />
      </g>
    </g>
  ),
}
