import { useState, useMemo } from 'react'

function highlight(text, query) {
  if (!query || !text) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text.slice(0, 120)
  const start = Math.max(0, idx - 40)
  const end = Math.min(text.length, idx + query.length + 60)
  const pre = start > 0 ? '…' : ''
  const post = end < text.length ? '…' : ''
  return (
    <>
      {pre}{text.slice(start, idx)}
      <mark style={{ background: 'var(--accent-light)', color: 'var(--accent-text)', borderRadius: 2, padding: '0 2px' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length, end)}{post}
    </>
  )
}

export default function NotesSearch({ savedBooks, onResume }) {
  const [q, setQ] = useState('')

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (term.length < 2) return []
    const hits = []
    for (const book of savedBooks) {
      if (!book.lessonPlan) continue
      for (const m of book.lessonPlan.modules) {
        const titleMatch = m.title?.toLowerCase().includes(term)
        const notesMatch = m.notes?.toLowerCase().includes(term)
        const hlMatches = (m.highlights || []).filter(h => h.toLowerCase().includes(term))
        if (titleMatch || notesMatch || hlMatches.length) {
          hits.push({ book, module: m, titleMatch, notesSnippet: notesMatch ? m.notes : null, highlights: hlMatches })
        }
      }
    }
    return hits.slice(0, 20)
  }, [q, savedBooks])

  return (
    <div>
      <div style={{
        display: 'flex', gap: 8,
        border: '1.5px solid var(--border-2)', borderRadius: 10,
        background: 'oklch(99% 0.004 75)',
        overflow: 'hidden', marginBottom: results.length ? 12 : 0,
      }}>
        <input
          type="text"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search your highlights and notes…"
          autoFocus
          style={{
            flex: 1, border: 'none', background: 'transparent',
            fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink)',
            padding: '13px 16px', outline: 'none',
          }}
        />
        {q && (
          <button onClick={() => setQ('')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--ink-4)', padding: '0 14px', fontSize: 18, lineHeight: 1,
          }}>×</button>
        )}
      </div>

      {q.trim().length >= 2 && results.length === 0 && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-4)', padding: '12px 0' }}>
          No matches in your notes or highlights
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {results.map(({ book, module, titleMatch, notesSnippet, highlights }) => (
          <button
            key={`${book.id}-${module.id}`}
            onClick={() => onResume(book)}
            style={{
              display: 'block', width: '100%', textAlign: 'left',
              background: 'var(--cream-2)', border: 'none', cursor: 'pointer',
              borderRadius: 10, padding: '12px 14px',
              transition: 'background 0.12s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-3)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--cream-2)'}
          >
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)', marginBottom: 3, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              {book.title}
            </p>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: 14, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: notesSnippet || highlights.length ? 6 : 0 }}>
              {titleMatch ? highlight(module.title, q.trim()) : module.title}
            </p>
            {notesSnippet && (
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-3)', lineHeight: 1.5 }}>
                📝 {highlight(notesSnippet, q.trim())}
              </p>
            )}
            {highlights.slice(0, 2).map((h, i) => (
              <p key={i} style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-3)', lineHeight: 1.5, marginTop: notesSnippet ? 4 : 0 }}>
                ✦ {highlight(h, q.trim())}
              </p>
            ))}
            {highlights.length > 2 && (
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)', marginTop: 4 }}>
                +{highlights.length - 2} more highlights
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
