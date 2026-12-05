import { useState, useEffect, useRef } from 'react'

const PARTICLES = [
  { id: 1, tx: 'translate(-20px, -30px)', color: '#ff6b35' },
  { id: 2, tx: 'translate(22px, -26px)',  color: '#ffd700' },
  { id: 3, tx: 'translate(0px, -36px)',   color: '#ff4040' },
  { id: 4, tx: 'translate(26px, -14px)',  color: '#ff9500' },
  { id: 5, tx: 'translate(-24px, -14px)', color: '#ffd700' },
  { id: 6, tx: 'translate(-8px, -32px)',  color: '#ff6b35' },
]

export default function StreakBadge({ streak }) {
  const prevRef = useRef(streak)
  const [bursting, setBursting] = useState(false)
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    if (streak > prevRef.current) {
      setBursting(true)
      setShowToast(true)
      const t1 = setTimeout(() => setBursting(false), 700)
      const t2 = setTimeout(() => setShowToast(false), 2200)
      prevRef.current = streak
      return () => { clearTimeout(t1); clearTimeout(t2) }
    }
    prevRef.current = streak
  }, [streak])

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      {showToast && (
        <div style={{
          position: 'absolute', top: -32, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--ink)', color: 'var(--cream)',
          fontFamily: 'var(--font-sans)', fontSize: 11.5, fontWeight: 500,
          padding: '3px 10px', borderRadius: 99, whiteSpace: 'nowrap',
          animation: 'streak-toast 2.2s ease forwards',
          pointerEvents: 'none', zIndex: 20,
        }}>
          🔥 {streak}-day streak!
        </div>
      )}

      <span
        title={`${streak}-day streak`}
        style={{
          fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: 'var(--ink)',
          display: 'flex', alignItems: 'center', gap: 6, position: 'relative',
          background: 'var(--cream-2)', border: '1px solid var(--border)',
          borderRadius: 99, padding: '5px 12px', whiteSpace: 'nowrap',
        }}
      >
        <span style={{
          display: 'inline-block', fontSize: 14,
          animation: bursting
            ? 'streak-flame-burst 0.5s cubic-bezier(0.36,0.07,0.19,0.97) forwards'
            : 'streak-flame-idle 2.4s ease-in-out infinite',
        }}>
          🔥
        </span>

        <span style={{
          display: 'inline-block',
          animation: bursting ? 'streak-num-pop 0.45s cubic-bezier(0.36,0.07,0.19,0.97) forwards' : 'none',
        }}>
          {streak}
        </span>
        <span>day streak</span>

        {bursting && PARTICLES.map(p => (
          <span key={p.id} style={{
            position: 'absolute', left: 6, top: 8,
            width: 5, height: 5, borderRadius: '50%',
            background: p.color,
            '--tx': p.tx,
            animation: `streak-particle 0.65s ease-out forwards`,
            animationDelay: `${p.id * 30}ms`,
            pointerEvents: 'none',
          }} />
        ))}
      </span>
    </div>
  )
}
