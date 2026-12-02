import { useState } from 'react'

function initials(title) {
  return title.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?'
}

function Placeholder({ title, style }) {
  return (
    <div style={{
      ...style,
      background: 'linear-gradient(145deg, oklch(88% 0.05 168), oklch(82% 0.07 185))',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 6, userSelect: 'none',
    }}>
      <span style={{
        fontFamily: 'var(--font-serif)', fontWeight: 300,
        fontSize: typeof style?.width === 'number' && style.width < 50 ? 14 : 28,
        color: 'oklch(35% 0.09 168)',
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}>
        {initials(title)}
      </span>
    </div>
  )
}

export default function BookCover({ src, title, style }) {
  const [failed, setFailed] = useState(false)
  if (failed || !src) return <Placeholder title={title} style={style} />
  return (
    <img
      src={src}
      alt={title}
      onError={() => setFailed(true)}
      style={{ ...style, objectFit: 'cover', display: 'block' }}
    />
  )
}
