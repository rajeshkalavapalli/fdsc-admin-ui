import { useId } from 'react'

/* Original illustrations for the dashboard tiles (drawn for FDSC, no outside artwork).
   Soft "3D" look from gradients and shadows. Each takes `size` (px). Gradient ids are made
   unique per instance with useId, so several can be on one page. */

const Svg = ({ size, children, label }) => (
  <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={label} style={{ display: 'block', overflow: 'visible' }}>
    {children}
  </svg>
)

/* A stack of gold rupee coins with one standing coin. */
export function CoinsArt({ size = 150 }) {
  const id = useId().replace(/:/g, '')
  const top = `${id}t`
  const side = `${id}s`
  const face = `${id}f`
  const blur = `${id}b`
  const stack = [0, 1, 2, 3]
  return (
    <Svg size={size} label="Coins">
      <defs>
        <linearGradient id={top} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset=".5" stopColor="#e8bd5c" />
          <stop offset="1" stopColor="#b8862a" />
        </linearGradient>
        <linearGradient id={side} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9a6c17" />
          <stop offset=".45" stopColor="#d9a845" />
          <stop offset="1" stopColor="#8a5f12" />
        </linearGradient>
        <radialGradient id={face} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff4c9" />
          <stop offset=".55" stopColor="#e6b752" />
          <stop offset="1" stopColor="#a87a20" />
        </radialGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="82" cy="146" rx="58" ry="8" fill="#000" opacity=".22" filter={`url(#${blur})`} />
      {stack.map((i) => {
        const y = 128 - i * 15
        return (
          <g key={i}>
            <rect x="26" y={y} width="84" height="15" fill={`url(#${side})`} />
            <ellipse cx="68" cy={y + 15} rx="42" ry="11" fill={`url(#${side})`} />
            <ellipse cx="68" cy={y} rx="42" ry="11" fill={`url(#${top})`} />
          </g>
        )
      })}
      <ellipse cx="68" cy="83" rx="30" ry="7.5" fill="none" stroke="#a87a20" strokeOpacity=".45" strokeWidth="1.5" />
      {/* standing coin */}
      <ellipse cx="122" cy="88" rx="29" ry="31" fill="#8a5f12" />
      <ellipse cx="118" cy="86" rx="29" ry="31" fill={`url(#${face})`} />
      <ellipse cx="118" cy="86" rx="21" ry="23" fill="none" stroke="#9a6c17" strokeOpacity=".55" strokeWidth="2" />
      <text x="118" y="97" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="30" fill="#8a5f12">₹</text>
      <ellipse cx="108" cy="70" rx="8" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 108 70)" />
    </Svg>
  )
}

/* A desk calendar with a gold ring binding and a ticked day. */
export function CalendarArt({ size = 150 }) {
  const id = useId().replace(/:/g, '')
  const body = `${id}p`
  const band = `${id}h`
  const ring = `${id}r`
  const tick = `${id}k`
  const blur = `${id}b`
  return (
    <Svg size={size} label="Calendar">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece6d8" />
        </linearGradient>
        <linearGradient id={band} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d3a6b" />
          <stop offset="1" stopColor="#0b1a33" />
        </linearGradient>
        <linearGradient id={ring} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a87a20" />
          <stop offset=".5" stopColor="#fff0b8" />
          <stop offset="1" stopColor="#a87a20" />
        </linearGradient>
        <radialGradient id={tick} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#7be0a8" />
          <stop offset="1" stopColor="#1d6b3c" />
        </radialGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="80" cy="148" rx="56" ry="7" fill="#000" opacity=".2" filter={`url(#${blur})`} />
      <g transform="rotate(-8 80 90)">
        <rect x="28" y="38" width="108" height="104" rx="14" fill="#c9bfa9" />
        <rect x="24" y="34" width="108" height="104" rx="14" fill={`url(#${body})`} />
        <path d="M24 48a14 14 0 0 1 14-14h80a14 14 0 0 1 14 14v14H24z" fill={`url(#${band})`} />
        {[46, 78, 110].map((x) => (
          <rect key={x} x={x - 4} y="22" width="8" height="22" rx="4" fill={`url(#${ring})`} />
        ))}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect key={`${r}-${c}`} x={36 + c * 18} y={72 + r * 15} width="11" height="8" rx="2.5" fill={r === 2 && c === 3 ? '#c9a04e' : '#0b1a33'} opacity={r === 2 && c === 3 ? 1 : 0.13} />
          )),
        )}
      </g>
      <circle cx="124" cy="120" r="20" fill={`url(#${tick})`} />
      <path d="M114 120l7 7 13-14" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

/* An hourglass with gold frame and falling sand. */
export function HourglassArt({ size = 150 }) {
  const id = useId().replace(/:/g, '')
  const wood = `${id}w`
  const glass = `${id}g`
  const sand = `${id}s`
  const blur = `${id}b`
  return (
    <Svg size={size} label="Hourglass">
      <defs>
        <linearGradient id={wood} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset=".45" stopColor="#d9a845" />
          <stop offset="1" stopColor="#8a5f12" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".85" />
          <stop offset=".5" stopColor="#dfe8f5" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".8" />
        </linearGradient>
        <linearGradient id={sand} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3c86a" />
          <stop offset="1" stopColor="#c98b25" />
        </linearGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="82" cy="150" rx="46" ry="6" fill="#000" opacity=".22" filter={`url(#${blur})`} />
      <g transform="rotate(10 82 85)">
        <path d="M48 30h68c0 28-20 40-26 55 6 15 26 27 26 55H48c0-28 20-40 26-55-6-15-26-27-26-55z" fill={`url(#${glass})`} stroke="#c7d2e2" strokeWidth="2" />
        <path d="M58 50h48c-4 14-16 22-24 31-8-9-20-17-24-31z" fill={`url(#${sand})`} />
        <path d="M82 84v38" stroke="#e0a947" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 5" />
        <path d="M52 140c4-16 18-22 30-24 12 2 26 8 30 24z" fill={`url(#${sand})`} />
        <rect x="38" y="20" width="88" height="13" rx="6.5" fill={`url(#${wood})`} />
        <rect x="38" y="137" width="88" height="13" rx="6.5" fill={`url(#${wood})`} />
        <path d="M58 40c2 10 6 16 10 20" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" fill="none" />
      </g>
    </Svg>
  )
}

/* A graduation cap with a gold tassel. */
export function CapArt({ size = 150 }) {
  const id = useId().replace(/:/g, '')
  const board = `${id}d`
  const base = `${id}a`
  const gold = `${id}g`
  const blur = `${id}b`
  return (
    <Svg size={size} label="Graduation cap">
      <defs>
        <linearGradient id={board} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a4d86" />
          <stop offset=".55" stopColor="#12284d" />
          <stop offset="1" stopColor="#07111f" />
        </linearGradient>
        <linearGradient id={base} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0b1a33" />
          <stop offset=".5" stopColor="#24447a" />
          <stop offset="1" stopColor="#0b1a33" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="1" stopColor="#c9a04e" />
        </linearGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="82" cy="146" rx="52" ry="7" fill="#000" opacity=".25" filter={`url(#${blur})`} />
      <path d="M44 78v34c0 12 18 22 38 22s38-10 38-22V78z" fill={`url(#${base})`} />
      <path d="M82 40l68 30-68 30-68-30z" fill={`url(#${board})`} />
      <path d="M82 40l68 30-68 30" fill="none" stroke="#3d64a8" strokeOpacity=".5" strokeWidth="1.5" />
      <circle cx="82" cy="70" r="5" fill={`url(#${gold})`} />
      <path d="M82 70l40 16v34" fill="none" stroke={`url(#${gold})`} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M116 118h12l3 18h-18z" fill={`url(#${gold})`} />
    </Svg>
  )
}
