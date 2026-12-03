import { useState, useCallback } from 'react'
import ProgressBar from './ProgressBar'
import ModuleCard from './ModuleCard'
import ExportMenu from './ExportMenu'
import BookCover from './BookCover'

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

const TEXT_SIZES = [13, 14, 15, 16, 18]
const TEXT_SIZE_KEY = 'll_text_size'

export default function LessonPlan({ book, onStatusChange, onNotesChange, onHighlightsChange, onBack, isGenerating, generationError, onRetry, onLoadMore, loadingMore, loadMoreError, onRetryLoadMore }) {
  const [search, setSearch] = useState('')
  const [textSize, setTextSize] = useState(() => {
    const saved = parseInt(localStorage.getItem(TEXT_SIZE_KEY))
    return TEXT_SIZES.includes(saved) ? saved : 14
  })
  const modules = book?.lessonPlan?.modules || []

  const changeSize = useCallback((dir) => {
    setTextSize(prev => {
      const idx = TEXT_SIZES.indexOf(prev)
      const next = TEXT_SIZES[Math.max(0, Math.min(TEXT_SIZES.length - 1, idx + dir))]
      localStorage.setItem(TEXT_SIZE_KEY, next)
      return next
    })
  }, [])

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <button onClick={onBack} style={{
          fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)',
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          transition: 'color 0.15s',
        }}
        onMouseEnter={e => e.target.style.color = 'var(--ink)'}
        onMouseLeave={e => e.target.style.color = 'var(--ink-3)'}
        >
          ← Back
        </button>
        <ExportMenu book={book} />
      </div>

      {/* Book header */}
      <div className="book-header" style={{ marginBottom: 40, paddingBottom: 32, borderBottom: '1px solid var(--border)' }}>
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

      {isGenerating ? (
        <StreamingIndicator />
      ) : generationError && modules.length === 0 ? (
        <ErrorState message={generationError} onRetry={onRetry} />
      ) : modules.length > 0 ? (
        <>
          <ProgressBar modules={modules} />

          {/* Search + text size */}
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
          {/* Text size controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
            {[{ dir: -1, label: 'A', size: 11 }, { dir: 1, label: 'A', size: 15 }].map(({ dir, label, size }) => (
              <button
                key={dir}
                onClick={() => changeSize(dir)}
                disabled={dir === -1 ? textSize === TEXT_SIZES[0] : textSize === TEXT_SIZES[TEXT_SIZES.length - 1]}
                title={dir === -1 ? 'Smaller text' : 'Larger text'}
                style={{
                  fontFamily: 'var(--font-serif)', fontSize: size, fontWeight: 400,
                  color: 'var(--ink-3)', background: 'var(--cream-2)',
                  border: '1px solid var(--border)', borderRadius: 6,
                  width: 32, height: 36, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: (dir === -1 ? textSize === TEXT_SIZES[0] : textSize === TEXT_SIZES[TEXT_SIZES.length - 1]) ? 0.35 : 1,
                  transition: 'opacity 0.15s, color 0.15s',
                  lineHeight: 1,
                }}
                onMouseEnter={e => { if (!e.currentTarget.disabled) e.currentTarget.style.color = 'var(--ink)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-3)' }}
              >
                {label}
              </button>
            ))}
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
                <button
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  style={{
                    fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                    color: loadingMore ? 'var(--ink-4)' : 'var(--accent)',
                    background: 'none', border: '1.5px solid currentColor',
                    borderRadius: 8, padding: '10px 24px', cursor: loadingMore ? 'default' : 'pointer',
                    transition: 'opacity 0.15s',
                  }}
                >
                  {loadingMore ? 'Loading next 3 lessons…' : 'Load next 3 lessons →'}
                </button>
              )}
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
