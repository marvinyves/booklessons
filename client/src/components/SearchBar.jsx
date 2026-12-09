import { useState, useCallback } from 'react'
import { searchBooks } from '../services/booksService'

function debounce(fn, delay) {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay) }
}

function DropdownBook({ book, onBuildPlan, generatingId }) {
  const coverFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(book.title)}&background=d4e8e3&color=1a4a40&size=64&font-size=0.35&bold=true`
  const isGenerating = generatingId === book.id

  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px',
        transition: 'background 0.1s',
        cursor: 'default',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-2)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <img
        src={book.coverImage || coverFallback}
        onError={e => { e.target.src = coverFallback }}
        alt={book.title}
        style={{ width: 32, height: 44, objectFit: 'cover', borderRadius: 3, flexShrink: 0, background: 'var(--cream-3)' }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontFamily: 'var(--font-serif)', fontSize: 14, color: 'var(--ink)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          letterSpacing: '-0.01em', marginBottom: 2,
        }}>
          {book.title}
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>
          {book.author}{book.publishedYear ? ` · ${book.publishedYear}` : ''}
        </p>
      </div>
      <button
        onMouseDown={e => { e.preventDefault(); onBuildPlan(book) }}
        disabled={isGenerating}
        style={{
          fontFamily: 'var(--font-sans)', fontSize: 11.5, fontWeight: 500,
          color: isGenerating ? 'var(--ink-4)' : 'var(--accent)',
          background: isGenerating ? 'var(--cream-3)' : 'var(--accent-light)',
          border: 'none', cursor: isGenerating ? 'default' : 'pointer',
          padding: '5px 10px', borderRadius: 5, flexShrink: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {isGenerating ? '…' : 'Lesson Plan'}
      </button>
    </div>
  )
}

export default function SearchBar({ onSearch, onBuildPlan, generatingId, loading, autoFocus, searchHistory = [], onRemoveHistory, dropUp = false, aiMode = false, onToggleAi }) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [liveResults, setLiveResults] = useState([])
  const [liveLoading, setLiveLoading] = useState(false)

  const doLiveSearch = useCallback(
    debounce(async (q) => {
      if (q.length < 2) { setLiveResults([]); return }
      setLiveLoading(true)
      try {
        const results = await searchBooks(q)
        setLiveResults(results.slice(0, 8))
      } catch { setLiveResults([]) }
      finally { setLiveLoading(false) }
    }, 350),
    []
  )

  function handleChange(e) {
    const val = e.target.value
    setQuery(val)
    if (aiMode || !val.trim()) { setLiveResults([]); return }
    doLiveSearch(val.trim())
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (query.trim()) {
      setLiveResults([])
      onSearch(query.trim())
    }
  }

  function handleKey(e) {
    if (e.key === 'Escape') { setLiveResults([]); e.target.blur() }
  }

  function runRecent(q) {
    setQuery(q)
    setLiveResults([])
    onSearch(q)
  }

  const hasQuery = query.trim().length > 0
  const showLive = focused && (liveResults.length > 0 || liveLoading) && hasQuery
  const showRecents = focused && !hasQuery && searchHistory.length > 0
  const showDropdown = showLive || showRecents

  return (
    <div style={{ position: 'relative' }}>
      <form onSubmit={handleSubmit}>
        <div style={{
          display: 'flex', gap: 8,
          border: `1.5px solid ${focused ? 'var(--accent)' : 'var(--border-2)'}`,
          borderRadius: showDropdown ? (dropUp ? '0 0 10px 10px' : '10px 10px 0 0') : 10,
          background: 'oklch(99% 0.004 75)',
          transition: 'border-color 0.15s',
          overflow: 'hidden',
        }}>
          <input
            type="text"
            value={query}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            onKeyDown={handleKey}
            placeholder={aiMode ? 'Describe a goal or topic…' : 'Search by title or author…'}
            autoFocus={autoFocus}
            disabled={loading}
            style={{
              flex: 1, border: 'none', background: 'transparent',
              fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink)',
              padding: '13px 16px', outline: 'none',
            }}
          />
          {onToggleAi && (
            <button
              type="button"
              onClick={onToggleAi}
              aria-pressed={aiMode}
              aria-label="Search with AI"
              style={{
                alignSelf: 'center', flexShrink: 0,
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '5px 10px', borderRadius: 99, border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600,
                background: aiMode ? 'var(--accent)' : 'var(--cream-3)',
                color: aiMode ? 'oklch(99% 0.004 75)' : 'var(--ink-3)',
                transition: 'background 0.15s, color 0.15s',
              }}
            >
              <span style={{ fontSize: 12 }}>✦</span> AI
            </button>
          )}
          <button
            type="submit"
            disabled={loading || !query.trim()}
            style={{
              fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
              color: (!loading && query.trim()) ? 'oklch(99% 0.004 75)' : 'var(--ink-4)',
              background: (!loading && query.trim()) ? 'var(--accent)' : 'var(--cream-3)',
              border: 'none', cursor: (!loading && query.trim()) ? 'pointer' : 'default',
              padding: '0 20px', margin: 4, borderRadius: 7,
              transition: 'background 0.15s, color 0.15s',
              whiteSpace: 'nowrap',
            }}
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
      </form>

      {/* Recents dropdown */}
      {showRecents && (
        <div style={{
          position: 'absolute', ...(dropUp ? { bottom: '100%' } : { top: '100%' }), left: 0, right: 0, zIndex: 300,
          background: 'oklch(99% 0.004 75)',
          border: '1.5px solid var(--accent)', ...(dropUp ? { borderBottom: '1px solid var(--border)' } : { borderTop: '1px solid var(--border)' }),
          borderRadius: dropUp ? '10px 10px 0 0' : '0 0 10px 10px',
          boxShadow: dropUp ? '0 -8px 24px oklch(18% 0.015 65 / 0.08)' : '0 8px 24px oklch(18% 0.015 65 / 0.08)',
          maxHeight: '55vh', overflowY: 'auto',
        }}>
          <div style={{
            padding: '8px 16px 4px',
            fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
            color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            Recent
          </div>
          {searchHistory.map((q) => (
            <div
              key={q}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 16px',
                transition: 'background 0.1s', cursor: 'pointer',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              onMouseDown={e => { e.preventDefault(); runRecent(q) }}
            >
              {/* Clock icon */}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: 'var(--ink-4)', flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <span style={{ flex: 1, fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink)' }}>
                {q}
              </span>
              {/* Remove button */}
              <button
                onMouseDown={e => { e.stopPropagation(); e.preventDefault(); onRemoveHistory?.(q) }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--ink-4)', fontSize: 14, padding: '2px 4px',
                  lineHeight: 1, borderRadius: 4,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Live results dropdown */}
      {showLive && (
        <div style={{
          position: 'absolute', ...(dropUp ? { bottom: '100%' } : { top: '100%' }), left: 0, right: 0, zIndex: 300,
          background: 'oklch(99% 0.004 75)',
          border: '1.5px solid var(--accent)', ...(dropUp ? { borderBottom: '1px solid var(--border)' } : { borderTop: '1px solid var(--border)' }),
          borderRadius: dropUp ? '10px 10px 0 0' : '0 0 10px 10px',
          boxShadow: dropUp ? '0 -8px 24px oklch(18% 0.015 65 / 0.08)' : '0 8px 24px oklch(18% 0.015 65 / 0.08)',
          maxHeight: '55vh', overflowY: 'auto',
        }}>
          {liveLoading ? (
            <div style={{ padding: '14px 16px', fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-4)' }}>
              Searching…
            </div>
          ) : (
            <>
              {liveResults.map(book => (
                <DropdownBook
                  key={book.id}
                  book={book}
                  onBuildPlan={(b) => { setLiveResults([]); onBuildPlan(b) }}
                  generatingId={generatingId}
                />
              ))}
              <div
                onMouseDown={(e) => { e.preventDefault(); if (query.trim()) { setLiveResults([]); onSearch(query.trim()) } }}
                style={{
                  padding: '10px 16px',
                  borderTop: '1px solid var(--border)',
                  fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-3)',
                  cursor: 'pointer', transition: 'background 0.1s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                See all results for "{query}" →
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
