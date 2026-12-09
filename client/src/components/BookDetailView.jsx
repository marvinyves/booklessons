import { useState, useEffect } from 'react'
import { findSavedBook } from '../hooks/useLessonStore'
import { API_BASE } from '../services/api.js'

function Stars({ rating }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => {
        const filled = rating >= i - 0.25
        const half = !filled && rating >= i - 0.75
        return (
          <span
            key={i}
            style={{
              color: filled ? '#f59e0b' : half ? '#f59e0b' : 'var(--border-2)',
              fontSize: 13, lineHeight: 1,
              opacity: half ? 0.55 : 1,
            }}
          >
            ★
          </span>
        )
      })}
    </div>
  )
}

function formatRatings(count) {
  if (!count) return ''
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k ratings`
  return `${count} ratings`
}

function cleanHtml(str) {
  return (str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function splitIntoParagraphs(text) {
  if (!text) return []
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text]
  const half = Math.ceil(sentences.length / 2)
  return [
    sentences.slice(0, half).join(' ').trim(),
    sentences.slice(half).join(' ').trim(),
  ].filter(Boolean)
}

function extractKeyIdeas(text) {
  if (!text) return []
  const sentences = text.match(/[^.!?]+[.!?]+/g) || []
  return sentences
    .filter(s => s.trim().length > 45 && s.trim().length < 180)
    .slice(0, 3)
    .map(s => s.trim())
}

export default function BookDetailView({ book, onBuildPlan, onBack, savedBooks, generatingId }) {
  const [googleVol, setGoogleVol] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setGoogleVol(null)
    const params = new URLSearchParams({ title: book.title, author: book.author || '' })
    fetch(`${API_BASE}/api/rating?${params}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data && (data.averageRating || data.description || data.thumbnail)) {
          setGoogleVol({ ...data, imageLinks: data.thumbnail ? { thumbnail: data.thumbnail } : undefined })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [book.id || book.title])

  const savedBook = findSavedBook(savedBooks, book)
  const hasLessonPlan = !!savedBook?.lessonPlan
  const isGenerating = generatingId === book.id

  const coverFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(book.title)}&background=d4e8e3&color=1a4a40&size=200&font-size=0.28&bold=true`
  const coverUrl = googleVol?.imageLinks?.thumbnail?.replace('http://', 'https://') || book.coverImage || null

  const isStarter = !!book.slug
  const rawDescription = isStarter
    ? (book.summary || googleVol?.description || '')
    : (googleVol?.description || book.summary || book.tagline || '')
  const description = cleanHtml(rawDescription)
  const paragraphs = splitIntoParagraphs(description)
  const keyIdeas = extractKeyIdeas(description)

  const storedRating = isStarter && book.rating
  const rating = storedRating ? book.rating : (googleVol?.averageRating ?? book.rating)
  const ratingsCount = storedRating ? book.ratingsCount : (googleVol?.ratingsCount ?? book.ratingsCount)
  const ratingLabel = storedRating ? 'Reader rating · Open Library' : 'Google Books score'
  const started = !!savedBook?.lessonPlan?.modules?.some(m => m.status !== 'not_started')
  const showLoading = loading && !rating && !description
  const pageCount = googleVol?.pageCount
  const categories = googleVol?.categories || []
  const year = (googleVol?.publishedDate || book.publishedYear || '').toString().slice(0, 4)

  return (
    <div>
      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)',
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          display: 'flex', alignItems: 'center', gap: 4,
          marginBottom: 24,
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--ink)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-3)'}
      >
        ← Back
      </button>

      {/* Hero: cover + meta */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 24 }}>
        <img
          src={coverUrl || coverFallback}
          onError={e => { e.target.src = coverFallback }}
          alt={book.title}
          style={{
            width: 100, height: 136, objectFit: 'cover', borderRadius: 6, flexShrink: 0,
            background: 'var(--cream-3)',
            boxShadow: '3px 6px 20px oklch(18% 0.015 65 / 0.14)',
            display: 'block',
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{
            fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 600,
            color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 1.25,
            marginBottom: 6,
          }}>
            {book.title}
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink-3)', marginBottom: 12, letterSpacing: '-0.01em' }}>
            {book.author}{year ? ` · ${year}` : ''}
          </p>
          {/* Genre tags from Google Books */}
          {!loading && categories.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {categories.flatMap(c => c.split(' / ')).slice(0, 3).map((cat, i) => (
                <span key={i} style={{
                  fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 500,
                  color: 'var(--accent)', background: 'var(--accent-light)',
                  borderRadius: 99, padding: '3px 9px',
                }}>
                  {cat.trim()}
                </span>
              ))}
            </div>
          )}
          {!loading && pageCount > 0 && (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>
              {pageCount} pages
            </p>
          )}
        </div>
      </div>

      {/* Google Books score */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        background: 'var(--cream-2)', border: '1px solid var(--border)',
        borderRadius: 12, padding: '14px 16px', marginBottom: 24,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'white', boxShadow: '0 1px 4px oklch(18% 0.015 65 / 0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, fontSize: 15, fontWeight: 700,
          fontFamily: 'var(--font-sans)', color: storedRating ? '#f59e0b' : '#4285f4',
        }}>
          {storedRating ? '★' : 'G'}
        </div>
        <div>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.07em',
            color: 'var(--ink-4)', marginBottom: 5,
          }}>
            {ratingLabel}
          </p>
          {loading && !rating && !storedRating ? (
            <div style={{ height: 16, width: 130, background: 'var(--cream-3)', borderRadius: 4 }} />
          ) : rating ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Stars rating={rating} />
              <span style={{
                fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 600,
                color: 'var(--ink)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em',
              }}>
                {rating.toFixed(1)}
              </span>
              {ratingsCount > 0 && (
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)' }}>
                  · {formatRatings(ratingsCount)}
                </span>
              )}
            </div>
          ) : (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-4)' }}>
              Rating unavailable right now
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      {(description || showLoading) && (
        <div style={{ marginBottom: 24 }}>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.07em',
            color: 'var(--ink-4)', marginBottom: 10,
          }}>
            About this book
          </p>
          {showLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[100, 85, 70].map((w, i) => (
                <div key={i} style={{ height: 14, background: 'var(--cream-3)', borderRadius: 3, width: `${w}%`, animation: 'detail-pulse 1.5s ease-in-out infinite' }} />
              ))}
            </div>
          ) : (
            paragraphs.map((p, i) => (
              <p key={i} style={{
                fontFamily: 'var(--font-serif)', fontSize: 15, color: 'var(--ink-2)',
                lineHeight: 1.65, letterSpacing: '-0.01em',
                marginBottom: i < paragraphs.length - 1 ? 12 : 0,
              }}>
                {p}
              </p>
            ))
          )}
        </div>
      )}

      {/* Key ideas */}
      {keyIdeas.length > 1 && (
        <div style={{ marginBottom: 32 }}>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.07em',
            color: 'var(--ink-4)', marginBottom: 10,
          }}>
            Key ideas
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {keyIdeas.map((idea, i) => (
              <div key={i} style={{
                display: 'flex', gap: 10, alignItems: 'flex-start',
                padding: '10px 12px', background: 'var(--cream-2)',
                borderRadius: 10, border: '1px solid var(--border)',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: 'var(--accent)', color: 'white',
                  fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: 1,
                }}>
                  {i + 1}
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.45, letterSpacing: '-0.01em' }}>
                  {idea}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <button
        onClick={() => onBuildPlan(book)}
        disabled={isGenerating}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          background: isGenerating ? 'var(--cream-3)' : 'var(--accent)',
          color: isGenerating ? 'var(--ink-4)' : 'white',
          border: 'none', borderRadius: 13, padding: '15px 20px',
          fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 600,
          letterSpacing: '-0.01em', cursor: isGenerating ? 'default' : 'pointer',
          boxShadow: isGenerating ? 'none' : '0 4px 16px oklch(48% 0.13 168 / 0.28)',
          transition: 'opacity 0.15s, background 0.15s',
        }}
        onMouseEnter={e => { if (!isGenerating) e.currentTarget.style.opacity = '0.88' }}
        onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
      >
        {isGenerating ? 'Generating…' : isStarter ? (started ? 'Resume lessons' : 'Start lessons') : hasLessonPlan ? 'Open Lesson Plan' : 'Build Lesson Plan'}
      </button>

      <style>{`
        @keyframes detail-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}
