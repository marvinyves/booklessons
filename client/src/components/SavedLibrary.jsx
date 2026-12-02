function getProgress(book) {
  if (!book.lessonPlan) return { done: 0, total: 0, pct: 0 }
  const total = book.lessonPlan.modules.length
  const done = book.lessonPlan.modules.filter((m) => m.status === 'applied').length
  const pct = total ? Math.round((done / total) * 100) : 0
  return { done, total, pct }
}

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now - d) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const coverFallback = (title) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(title)}&background=d4e8e3&color=1a4a40&size=64&font-size=0.35&bold=true`

export default function SavedLibrary({ savedBooks, onResume, onViewLibrary }) {
  if (savedBooks.length === 0) return null

  const recent = [...savedBooks]
    .sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt))
    .slice(0, 3)

  return (
    <div style={{ marginTop: 48 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
          Continue reading
        </h2>
        {savedBooks.length > 0 && (
          <button onClick={onViewLibrary} style={{
            fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--accent)',
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          }}>
            All {savedBooks.length} books →
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {recent.map((book) => {
          const { done, total, pct } = getProgress(book)
          return (
            <button
              key={book.id}
              onClick={() => onResume(book)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 0',
                borderBottom: '1px solid var(--border)',
                background: 'none', border: 'none', borderBottom: '1px solid var(--border)',
                cursor: 'pointer', textAlign: 'left', width: '100%',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              <img
                src={book.coverImage || coverFallback(book.title)}
                alt={book.title}
                onError={(e) => { e.target.src = coverFallback(book.title) }}
                style={{ width: 36, height: 50, objectFit: 'cover', borderRadius: 3, flexShrink: 0, background: 'var(--cream-3)' }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontFamily: 'var(--font-serif)', fontSize: 14.5, fontWeight: 400,
                  color: 'var(--ink)', letterSpacing: '-0.01em',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  marginBottom: 4,
                }}>
                  {book.title}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {total > 0 ? (
                    <>
                      <div style={{ width: 72, height: 2, background: 'var(--cream-3)', borderRadius: 1 }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)', borderRadius: 1 }} />
                      </div>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)' }}>
                        {done}/{total} mastered
                      </span>
                    </>
                  ) : (
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)' }}>No plan yet</span>
                  )}
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)' }}>
                    · {formatDate(book.lastAccessedAt)}
                  </span>
                </div>
              </div>
              <span style={{ color: 'var(--ink-4)', fontSize: 12, flexShrink: 0 }}>→</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
