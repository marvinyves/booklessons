import { useState } from 'react'

const STORAGE_KEY = 'll_daily_insight'

function getTodayKey() {
  return new Date().toISOString().slice(0, 10)
}

function pickInsight(savedBooks) {
  const pool = []
  for (const book of savedBooks) {
    for (const m of (book.lessonPlan?.modules || [])) {
      if ((m.status === 'mastered' || m.status === 'done') && m.keyWisdom) {
        pool.push({ wisdom: m.keyWisdom, moduleTitle: m.title, bookTitle: book.title })
      }
    }
  }
  if (pool.length === 0) return null
  return pool[Math.floor(Math.random() * pool.length)]
}

function getOrCreateInsight(savedBooks) {
  const today = getTodayKey()
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (cached?.date === today && !cached?.dismissed) return cached
    if (cached?.date === today && cached?.dismissed) return null
  } catch {}
  const insight = pickInsight(savedBooks)
  if (!insight) return null
  const entry = { date: today, ...insight }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entry))
  return entry
}

export default function DailyInsightCard({ savedBooks }) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const insight = getOrCreateInsight(savedBooks)
  if (!insight) return null

  function dismiss() {
    const today = getTodayKey()
    try {
      const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cached, date: today, dismissed: true }))
    } catch {}
    setDismissed(true)
  }

  return (
    <div style={{
      background: 'var(--cream-2)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: '14px 16px',
      marginBottom: 24,
      position: 'relative',
    }}>
      {/* Dismiss */}
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        style={{
          position: 'absolute', top: 10, right: 12,
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--ink-4)', fontSize: 15, lineHeight: 1, padding: 2,
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--ink)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-4)'}
      >
        ×
      </button>

      {/* Label */}
      <p style={{
        fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
        textTransform: 'uppercase', letterSpacing: '0.08em',
        color: 'var(--accent)', marginBottom: 10,
      }}>
        Today's insight
      </p>

      {/* Quote */}
      <p style={{
        fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 400,
        color: 'var(--ink)', lineHeight: 1.5, letterSpacing: '-0.01em',
        marginBottom: 10,
      }}>
        "{insight.wisdom}"
      </p>

      {/* Source */}
      <p style={{
        fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)',
        letterSpacing: '0.01em',
      }}>
        {insight.moduleTitle} · {insight.bookTitle}
      </p>
    </div>
  )
}
