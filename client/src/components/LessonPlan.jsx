import { useState, useEffect } from 'react'
import ProgressBar from './ProgressBar'
import ModuleCard from './ModuleCard'
import ExportMenu from './ExportMenu'
import BookCover from './BookCover'

function StarRating({ rating, count }) {
  if (!rating) return null
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  const stars = Array.from({ length: 5 }, (_, i) => {
    if (i < full) return 'full'
    if (i === full && half) return 'half'
    return 'empty'
  })
  const fmt = count >= 1000 ? `${(count / 1000).toFixed(0)}k` : String(count)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ display: 'flex', gap: 2 }}>
        {stars.map((s, i) => (
          <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={s !== 'empty' ? '#E8A020' : 'none'} stroke="#E8A020" strokeWidth="1.5">
            {s === 'half' ? (
              <>
                <defs><clipPath id={`hp${i}`}><rect x="0" y="0" width="12" height="24"/></clipPath></defs>
                <polygon points="12,2 15.1,8.3 22,9.3 17,14.1 18.2,21 12,17.8 5.8,21 7,14.1 2,9.3 8.9,8.3" stroke="#E8A020" strokeWidth="1.5" fill="none"/>
                <polygon points="12,2 15.1,8.3 22,9.3 17,14.1 18.2,21 12,17.8 5.8,21 7,14.1 2,9.3 8.9,8.3" fill="#E8A020" clipPath={`url(#hp${i})`}/>
              </>
            ) : (
              <polygon points="12,2 15.1,8.3 22,9.3 17,14.1 18.2,21 12,17.8 5.8,21 7,14.1 2,9.3 8.9,8.3"/>
            )}
          </svg>
        ))}
      </div>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>{rating.toFixed(1)}</span>
      {count > 0 && <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)' }}>· {fmt} ratings</span>}
    </div>
  )
}

function AboutSection({ book, googleRating }) {
  const [expanded, setExpanded] = useState(false)
  const synopsis = book?.synopsis || book?.summary
  if (!synopsis && !googleRating?.rating) return null

  const isLong = synopsis && synopsis.length > 220
  const shown = !isLong || expanded ? synopsis : synopsis.slice(0, 220).trimEnd() + '…'

  return (
    <div style={{ marginBottom: 32, paddingBottom: 32, borderBottom: '1px solid var(--border)' }}>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 10 }}>
        About this book
      </p>
      {googleRating?.rating > 0 && (
        <div style={{ marginBottom: 10 }}>
          <StarRating rating={googleRating.rating} count={googleRating.count} />
        </div>
      )}
      {synopsis && (
        <>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.65, margin: 0 }}>
            {shown}
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded(e => !e)}
              style={{ marginTop: 6, background: 'none', border: 'none', padding: 0, fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--accent)', cursor: 'pointer' }}
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </>
      )}
    </div>
  )
}

async function fetchGoogleBooksRating(title, author) {
  try {
    const q = encodeURIComponent(`intitle:${title} inauthor:${author}`)
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=1`)
    if (!res.ok) return null
    const data = await res.json()
    const info = data.items?.[0]?.volumeInfo
    if (!info) return null
    return { rating: info.averageRating || 0, count: info.ratingsCount || 0 }
  } catch {
    return null
  }
}

function StreamingIndicator() {
  return (
    <div style={{ padding: '64px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)',
            animation: 'bounce 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.18}s`,
          }} />
        ))}
      </div>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-3)' }}>
        Building your lesson plan…
      </p>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)' }}>
        Takes about 30 seconds
      </p>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div style={{
      padding: '48px 24px', display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 16, textAlign: 'center',
    }}>
      <div style={{ fontSize: 32, lineHeight: 1 }}>⚠️</div>
      <div>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 17, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 6 }}>
          Generation failed
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)', maxWidth: '34ch', lineHeight: 1.5 }}>
          {message || 'Something went wrong generating your lesson plan.'}
        </p>
      </div>
      <button
        onClick={onRetry}
        style={{
          fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600,
          color: '#fff', background: 'var(--accent)',
          border: 'none', borderRadius: 8, padding: '10px 24px',
          cursor: 'pointer', transition: 'opacity 0.15s',
        }}
        onMouseEnter={e => e.target.style.opacity = '0.85'}
        onMouseLeave={e => e.target.style.opacity = '1'}
      >
        Try again
      </button>
    </div>
  )
}

export default function LessonPlan({ book, textSize = 14, onStatusChange, onNotesChange, onHighlightsChange, onBack, onRemove, isGenerating, generationError, onRetry, onLoadMore, loadingMore, loadMoreError, onRetryLoadMore }) {
  const [search, setSearch] = useState('')
  const [googleRating, setGoogleRating] = useState(null)
  const modules = book?.lessonPlan?.modules || []

  useEffect(() => { window.scrollTo(0, 0) }, [])

  useEffect(() => {
    if (!book?.title) return
    // Only fetch if book doesn't already have a rating baked in
    if (book.rating) {
      setGoogleRating({ rating: book.rating, count: book.ratingsCount || 0 })
      return
    }
    let cancelled = false
    fetchGoogleBooksRating(book.title, book.author).then(r => {
      if (!cancelled) setGoogleRating(r)
    })
    return () => { cancelled = true }
  }, [book?.id])

  const displayedModules = search.trim()
    ? modules.filter((m) => {
        const q = search.toLowerCase()
        return (
          m.title?.toLowerCase().includes(q) ||
          m.quickSummary?.toLowerCase().includes(q) ||
          m.keyWisdom?.toLowerCase().includes(q)
        )
      })
    : modules

  return (
    <div>
      {/* Full-width back nav — div wrapper to avoid nested <button> */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          width: '100%',
          padding: '14px 0',
          borderBottom: '1px solid var(--border)',
          marginBottom: 28,
          color: 'var(--ink-3)',
        }}
      >
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, flex: 1,
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'inherit', padding: 0, transition: 'color 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--ink)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-3)'}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12.5 4.5L7 10L12.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>My Library</span>
        </button>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          {onRemove && (
            <button
              onClick={() => { onRemove(book.id); onBack() }}
              style={{
                fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)',
                background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px',
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.target.style.color = 'oklch(45% 0.15 25)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-4)'}
            >
              {book?.id?.startsWith('starter-') ? 'Clear progress' : 'Remove'}
            </button>
          )}
          <ExportMenu book={book} />
        </div>
      </div>

      {/* Book header */}
      <div className="book-header" style={{ marginBottom: 32, paddingBottom: 32, borderBottom: '1px solid var(--border)' }}>
        <BookCover
          src={book?.coverImage}
          title={book?.title}
          style={{ width: 64, height: 90, borderRadius: 4, flexShrink: 0 }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
            Lesson Plan
          </p>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            {book?.title}
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)' }}>
            {book?.author}
            {book?.lessonPlan && (
              <span style={{ color: 'var(--ink-4)' }}> · Generated {new Date(book.lessonPlan.generatedAt).toLocaleDateString()}</span>
            )}
          </p>
        </div>
      </div>

      {/* About this book */}
      <AboutSection book={book} googleRating={googleRating} />

      {isGenerating ? (
        <StreamingIndicator />
      ) : generationError && modules.length === 0 ? (
        <ErrorState message={generationError} onRetry={onRetry} />
      ) : modules.length > 0 ? (
        <>
          <ProgressBar modules={modules} />

          {/* Search bar */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 24 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--ink-4)' }} />
              <line x1="10.3" y1="10.3" x2="13.5" y2="13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ color: 'var(--ink-4)' }} />
            </svg>
            <input
              type="text"
              placeholder="Search modules…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%', boxSizing: 'border-box',
                fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink)',
                background: 'var(--cream-2)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '10px 12px 10px 36px',
                outline: 'none', transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 13, color: 'var(--ink-4)', padding: '2px 4px',
                }}
              >✕</button>
            )}
          </div>
          </div>

          {search && (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-4)', marginBottom: 16 }}>
              {displayedModules.length} of {modules.length} modules match
            </p>
          )}

          <div>
            {displayedModules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                book={book}
                textSize={textSize}
                onStatusChange={(moduleId, status) => onStatusChange(book.id, moduleId, status)}
                onNotesChange={(moduleId, notes) => onNotesChange?.(book.id, moduleId, notes)}
                onHighlightsChange={(moduleId, highlights) => onHighlightsChange?.(book.id, moduleId, highlights)}
              />
            ))}
            {displayedModules.length === 0 && (
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-4)', padding: '32px 0', textAlign: 'center' }}>
                No modules match "{search}"
              </p>
            )}
          </div>
          {modules.length < 12 && onLoadMore && (
            <div style={{ textAlign: 'center', paddingTop: 32 }}>
              {loadMoreError && (
                <div style={{ marginBottom: 12 }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'oklch(45% 0.15 25)', marginBottom: 8 }}>
                    Failed to load more — {loadMoreError}
                  </p>
                  <button
                    onClick={onRetryLoadMore}
                    style={{
                      fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
                      color: 'var(--accent)', background: 'none', border: 'none',
                      cursor: 'pointer', padding: 0, textDecoration: 'underline',
                    }}
                  >
                    Try again
                  </button>
                </div>
              )}
              {!loadMoreError && (
                loadingMore ? (
                  <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                    padding: '14px 24px',
                  }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"
                      style={{ animation: 'spin 0.9s linear infinite' }}>
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                    <span style={{
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)', fontWeight: 500,
                    }}>
                      Generating your next lessons…
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={onLoadMore}
                    style={{
                      fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                      color: 'var(--accent)',
                      background: 'none', border: '1.5px solid currentColor',
                      borderRadius: 8, padding: '10px 24px', cursor: 'pointer',
                      transition: 'opacity 0.15s',
                    }}
                  >
                    Load next 3 lessons →
                  </button>
                )
              )}
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
