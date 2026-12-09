import { useState } from 'react'
import { STARTER_BOOKS, SHELF_GROUPS } from '../data/starterShelf/books.js'
import { hasStarterPlan } from '../data/starterShelf/loaders.js'
import BookCover from './BookCover'
import { findSavedBook } from '../hooks/useLessonStore'

const COVER_W = 104
const COVER_H = 144

function surname(author) {
  const first = author.split(/ and |, /)[0].trim()
  return first.split(' ').pop()
}

function coverFontSize(title) {
  if (title.length > 30) return 12
  if (title.length > 18) return 13.5
  return 15
}

function progressFor(savedBooks, book) {
  const saved = findSavedBook(savedBooks, book)
  const mods = saved?.lessonPlan?.modules
  if (!mods?.length) return null
  const done = mods.filter((m) => m.status === 'applied').length
  return { done, total: mods.length, started: mods.some((m) => m.status !== 'not_started') }
}

function Tile({ book, progress, opening, onOpen, onViewDetail }) {
  const offline = hasStarterPlan(book.slug)
  const label = opening ? 'Opening…' : progress?.started ? 'Resume →' : offline ? 'Start lessons' : 'Build Lesson Plan'
  const primary = !progress?.started
  return (
    <div style={{ flexShrink: 0, width: COVER_W, scrollSnapAlign: 'start' }}>
      <button
        type="button"
        onClick={() => (onViewDetail || onOpen)(book)}
        disabled={opening}
        aria-label={`About ${book.title} by ${book.author}${offline ? ', available offline' : ''}`}
        style={{
          display: 'block', width: '100%', textAlign: 'left',
          background: 'none', border: 'none', padding: 0,
          cursor: opening ? 'wait' : 'pointer',
          opacity: opening ? 0.6 : 1,
          transition: 'opacity 0.15s, transform 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'none' }}
      >
        <div style={{
          position: 'relative', width: COVER_W, height: COVER_H, boxSizing: 'border-box',
          borderRadius: '6px 10px 10px 6px',
          boxShadow: '2px 4px 12px oklch(18% 0.015 65 / 0.22)',
          overflow: 'hidden',
        }}>
          {book.coverImage ? (
            <BookCover
              src={book.coverImage}
              title={book.title}
              style={{ width: COVER_W, height: COVER_H, objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <div style={{
              width: '100%', height: '100%', padding: '12px 10px', boxSizing: 'border-box',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
              background: book.cover.bg, color: book.cover.fg,
            }}>
              <span style={{
                fontFamily: 'var(--font-serif)', fontSize: coverFontSize(book.title), fontWeight: 600,
                lineHeight: 1.15, letterSpacing: '-0.01em', paddingRight: 14,
              }}>
                {book.title}
              </span>
              <span style={{
                fontFamily: 'var(--font-sans)', fontSize: 9, fontWeight: 600,
                letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.85,
              }}>
                {surname(book.author)}
              </span>
            </div>
          )}
          {offline && (
            <span aria-hidden="true" style={{
              position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: '50%',
              background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
          )}
          {progress?.started && (
            <span aria-hidden="true" style={{
              position: 'absolute', left: 0, right: 0, bottom: 0, height: 4,
              background: 'oklch(0% 0 0 / 0.18)',
            }}>
              <span style={{
                display: 'block', height: '100%',
                width: `${Math.round((progress.done / progress.total) * 100)}%`,
                background: 'var(--accent-mid)',
              }} />
            </span>
          )}
        </div>
        <p style={{
          fontFamily: 'var(--font-serif)', fontSize: 13, color: 'var(--ink)',
          lineHeight: 1.3, letterSpacing: '-0.01em', margin: '8px 0 2px',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {book.title}
        </p>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-3)', margin: 0,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {progress?.started ? `${progress.done}/${progress.total} mastered` : book.author}
        </p>
      </button>

      <button
        type="button"
        onClick={() => onOpen(book)}
        disabled={opening}
        aria-label={`${label}: ${book.title}`}
        style={{
          marginTop: 8, width: '100%', height: 32, borderRadius: 8,
          fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600,
          cursor: opening ? 'wait' : 'pointer', whiteSpace: 'nowrap',
          border: `1px solid ${primary ? 'var(--accent)' : 'var(--border-2)'}`,
          background: primary ? 'var(--accent)' : 'transparent',
          color: primary ? 'var(--cream)' : 'var(--accent)',
        }}
      >
        {label}
      </button>
    </div>
  )
}

export default function StarterShelf({ savedBooks, onOpenBook, onViewDetail, openingId }) {
  const [group, setGroup] = useState('All')
  const groups = group === 'All' ? SHELF_GROUPS : [group]

  return (
    <section aria-labelledby="starter-shelf-title" style={{ marginTop: 48 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 id="starter-shelf-title" style={{ fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.015em', lineHeight: 1.1, margin: 0 }}>
            Starter Shelf
          </h2>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)', margin: '5px 0 0' }}>
            {STARTER_BOOKS.length} books, lessons ready to open
          </p>
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0,
          background: 'var(--accent-light)', color: 'var(--accent-text)',
          borderRadius: 99, padding: '5px 10px',
          fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          Works offline
        </span>
      </div>

      <div className="shelf-scroll" role="tablist" aria-label="Shelf categories" style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 calc(var(--page-padding, 20px) * -1) 20px', padding: '0 var(--page-padding, 20px)' }}>
        {['All', ...SHELF_GROUPS].map((g) => {
          const active = g === group
          return (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setGroup(g)}
              style={{
                flexShrink: 0, height: 36, padding: '0 16px', borderRadius: 99,
                fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: active ? 600 : 500,
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border-2)'}`,
                background: active ? 'var(--accent)' : 'var(--cream-2)',
                color: active ? 'var(--cream)' : 'var(--ink)',
                cursor: 'pointer', whiteSpace: 'nowrap',
              }}
            >
              {g}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        {groups.map((g) => {
          const books = STARTER_BOOKS.filter((b) => b.group === g)
          return (
            <div key={g}>
              {group === 'All' && (
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em', margin: '0 0 12px' }}>
                  {g}
                </h3>
              )}
              <div
                className="shelf-scroll"
                style={group === 'All'
                  ? { display: 'flex', gap: 12, overflowX: 'auto', scrollSnapType: 'x proximity', margin: '0 calc(var(--page-padding, 20px) * -1)', padding: '2px var(--page-padding, 20px) 8px' }
                  : { display: 'flex', flexWrap: 'wrap', gap: '20px 12px' }}
              >
                {books.map((b) => (
                  <Tile
                    key={b.id}
                    book={b}
                    progress={progressFor(savedBooks, b)}
                    opening={openingId === b.id}
                    onOpen={onOpenBook}
                    onViewDetail={onViewDetail}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
