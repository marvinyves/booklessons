import ProgressBar from './ProgressBar'
import ModuleCard from './ModuleCard'
import ExportMenu from './ExportMenu'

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

export default function LessonPlan({ book, onStatusChange, onNotesChange, onBack, isGenerating, generationError, onRetry, onLoadMore, loadingMore, loadMoreError, onRetryLoadMore }) {
  const modules = book?.lessonPlan?.modules || []
  const coverFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(book?.title || '')}&background=d4e8e3&color=1a4a40&size=160&font-size=0.35&bold=true`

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
        <img
          src={book?.coverImage || coverFallback}
          alt={book?.title}
          onError={(e) => { e.target.src = coverFallback }}
          style={{ width: 64, height: 90, objectFit: 'cover', borderRadius: 4, flexShrink: 0, background: 'var(--cream-3)' }}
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
          <div>
            {modules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                book={book}
                onStatusChange={(moduleId, status) => onStatusChange(book.id, moduleId, status)}
                onNotesChange={(moduleId, notes) => onNotesChange?.(book.id, moduleId, notes)}
              />
            ))}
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
