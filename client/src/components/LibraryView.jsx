import { useState } from 'react'
import BookCover from './BookCover'
import Onboarding from './Onboarding'

const sciencePulseStyle = `
@keyframes sciencePulse {
  0%, 100% { box-shadow: 0 0 0 0 oklch(55% 0.13 168 / 0.35); }
  50% { box-shadow: 0 0 0 5px oklch(55% 0.13 168 / 0); }
}
`

function getStats(book) {
  if (!book.lessonPlan) return { done: 0, practiced: 0, total: 0, pct: 0, mastered: 0 }
  const modules = book.lessonPlan.modules
  const total = modules.length
  const mastered = modules.filter((m) => m.status === 'applied').length
  const practiced = modules.filter((m) => m.status === 'practiced').length
  const done = mastered + practiced
  const pct = total ? Math.round((mastered / total) * 100) : 0
  return { done, practiced, total, pct, mastered }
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

function StatusPill({ pct, mastered, total }) {
  if (!total) return (
    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 500, color: 'var(--ink-4)', background: 'var(--cream-3)', padding: '2px 7px', borderRadius: 99 }}>
      No plan yet
    </span>
  )
  if (mastered === total) return (
    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--applied)', background: 'oklch(93% 0.05 168)', padding: '2px 7px', borderRadius: 99 }}>
      ✓ Complete
    </span>
  )
  if (mastered === 0 && pct === 0) return (
    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 500, color: 'var(--ink-3)', background: 'var(--cream-3)', padding: '2px 7px', borderRadius: 99 }}>
      Not started
    </span>
  )
  return (
    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 500, color: 'var(--learning)', background: 'oklch(93% 0.05 60)', padding: '2px 7px', borderRadius: 99 }}>
      In progress
    </span>
  )
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6M14 11v6"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  )
}

function BookCard({ book, onResume, onRemove, isStarter }) {
  const { done, total, pct, mastered } = getStats(book)
  const coverSrc = book.coverImage || null

  return (
    <div style={{
      background: 'var(--cream-2)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      transition: 'border-color 0.15s, box-shadow 0.15s',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)' }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
    >
      {/* Cover */}
      <div style={{ position: 'relative', background: 'var(--cream-3)', aspectRatio: '3/4', maxHeight: 200, overflow: 'hidden' }}>
        {coverSrc ? (
          <BookCover
            src={coverSrc}
            title={book.title}
            style={{ width: '100%', height: '100%' }}
          />
        ) : book.cover ? (
          <div style={{
            width: '100%', height: '100%',
            background: book.cover.bg, color: book.cover.fg,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            padding: '12px 10px',
          }}>
            <span style={{
              fontFamily: 'var(--font-serif)', fontSize: 13, fontWeight: 600,
              lineHeight: 1.2, letterSpacing: '-0.01em',
            }}>
              {book.title}
            </span>
            <span style={{
              fontFamily: 'var(--font-sans)', fontSize: 9, fontWeight: 600,
              letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.85,
            }}>
              {book.author?.split(' ').slice(-1)[0]}
            </span>
          </div>
        ) : (
          <BookCover
            src={book.coverImage}
            title={book.title}
            style={{ width: '100%', height: '100%' }}
          />
        )}

        {/* Delete button — always visible, top-right corner */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(book.id) }}
          title={isStarter ? 'Clear progress' : 'Remove book'}
          style={{
            position: 'absolute', top: 7, right: 7,
            width: 30, height: 30,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(4px)',
            border: 'none', borderRadius: '50%',
            color: '#fff', cursor: 'pointer',
            transition: 'background 0.15s, transform 0.1s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(180,30,30,0.85)'; e.currentTarget.style.transform = 'scale(1.1)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.45)'; e.currentTarget.style.transform = 'scale(1)' }}
        >
          <TrashIcon />
        </button>

        {mastered > 0 && (
          <div style={{
            position: 'absolute', bottom: 8, right: 8,
            background: 'var(--applied)', color: '#fff',
            fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600,
            padding: '3px 8px', borderRadius: 99,
          }}>
            {mastered} mastered
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '14px 14px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div>
          <p style={{
            fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 400,
            color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.3,
            marginBottom: 2,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {book.title}
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)', lineHeight: 1.3 }}>
            {book.author}
          </p>
        </div>

        <StatusPill pct={pct} mastered={mastered} total={total} />

        {total > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)' }}>
                {done}/{total} modules
              </span>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>
                {pct}%
              </span>
            </div>
            <div style={{ height: 3, background: 'var(--cream-3)', borderRadius: 2 }}>
              <div style={{
                width: `${pct}%`, height: '100%',
                background: pct === 100 ? 'var(--applied)' : 'var(--accent)',
                borderRadius: 2, transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 4 }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)' }}>
            {formatDate(book.lastAccessedAt)}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => onRemove()}
              style={{
                fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)',
                background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px',
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.target.style.color = 'oklch(45% 0.15 25)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-4)'}
            >
              ✕
            </button>
            <button
              onClick={() => onResume(book)}
              style={{
                fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600,
                color: 'var(--accent)', background: 'var(--accent-light)',
                border: 'none', cursor: 'pointer', padding: '5px 12px', borderRadius: 5,
                transition: 'opacity 0.15s',
              }}
            >
              {!book.lessonPlan ? 'Build plan' : 'Resume'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LibraryView({ savedBooks, onResume, onRemove, onKindleImport }) {
  const [sort, setSort] = useState('recent')
  const [showScience, setShowScience] = useState(false)
  const [confirmBook, setConfirmBook] = useState(null)

  const sorted = [...savedBooks].sort((a, b) => {
    if (sort === 'recent') return new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt)
    if (sort === 'progress') {
      const pa = getStats(a), pb = getStats(b)
      return (pb.total ? pb.mastered / pb.total : 0) - (pa.total ? pa.mastered / pa.total : 0)
    }
    return a.title.localeCompare(b.title)
  })

  const totalMastered = savedBooks.reduce((acc, b) => acc + getStats(b).mastered, 0)
  const totalModules = savedBooks.reduce((acc, b) => acc + getStats(b).total, 0)

  return (
    <div>
      <style>{sciencePulseStyle}</style>
      {/* Header */}
      <div className="library-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 4 }}>
              My Library
            </h1>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)' }}>
              {savedBooks.length} {savedBooks.length === 1 ? 'book' : 'books'} · {totalMastered} of {totalModules} modules mastered
            </p>
          </div>
          <button
            onClick={() => setShowScience(v => !v)}
            style={{
              flexShrink: 0,
              background: showScience ? 'var(--accent)' : 'var(--accent-light)',
              border: '1px solid oklch(80% 0.07 168)',
              borderRadius: 99,
              padding: '4px 10px',
              fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
              color: showScience ? '#fff' : 'var(--accent)',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              whiteSpace: 'nowrap', marginTop: 4,
              cursor: 'pointer',
              transition: 'background 0.2s, color 0.2s',
              animation: showScience ? 'none' : 'sciencePulse 2.4s ease-in-out infinite',
            }}
          >
            Learning Science
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {onKindleImport && (
            <button
              onClick={onKindleImport}
              style={{
                fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 500,
                color: 'var(--accent)', background: 'var(--accent-light)',
                border: 'none', cursor: 'pointer', padding: '6px 12px', borderRadius: 7,
                whiteSpace: 'nowrap',
              }}
            >
              ⬆ Kindle
            </button>
          )}
        <div style={{ display: 'flex', gap: 2, background: 'var(--cream-2)', border: '1px solid var(--border)', borderRadius: 7, padding: 3 }}>
          {[['recent', 'Recent'], ['progress', 'Progress'], ['title', 'A–Z']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setSort(val)}
              style={{
                fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: sort === val ? 600 : 400,
                color: sort === val ? 'var(--ink)' : 'var(--ink-3)',
                background: sort === val ? 'var(--cream)' : 'none',
                border: 'none', cursor: 'pointer', padding: '4px 10px', borderRadius: 5,
                transition: 'all 0.12s',
                boxShadow: sort === val ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {label}
            </button>
          ))}
        </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 16,
      }}>
        {sorted.map((book) => (
          <BookCard key={book.id} book={book} onResume={onResume} onRemove={() => setConfirmBook(book)} />
        ))}
      </div>

      {/* Learning science — toggled by pill */}
      {showScience && <Onboarding />}

      {/* Delete confirmation modal */}
      {confirmBook && (
        <div
          onClick={() => setConfirmBook(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.35)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            padding: '0 0 32px',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--cream)', borderRadius: 16,
              padding: '28px 24px 24px',
              width: '100%', maxWidth: 360,
              boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
              display: 'flex', flexDirection: 'column', gap: 16,
            }}
          >
            <div>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 6 }}>
                Remove from library?
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>{confirmBook.title}</strong> and its lesson plan will be removed. This can't be undone.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setConfirmBook(null)}
                style={{
                  flex: 1, fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                  color: 'var(--ink-3)', background: 'var(--cream-3)',
                  border: '1px solid var(--border)', borderRadius: 10,
                  padding: '12px 0', cursor: 'pointer',
                  transition: 'opacity 0.15s',
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => { onRemove(confirmBook.id); setConfirmBook(null) }}
                style={{
                  flex: 1, fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600,
                  color: '#fff', background: 'oklch(42% 0.17 25)',
                  border: 'none', borderRadius: 10,
                  padding: '12px 0', cursor: 'pointer',
                  transition: 'opacity 0.15s',
                }}
                onMouseEnter={e => e.target.style.opacity = '0.85'}
                onMouseLeave={e => e.target.style.opacity = '1'}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
