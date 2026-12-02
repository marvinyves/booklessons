import { useState } from 'react'
import { distillHighlights } from '../services/distillService'

function getAllHighlights(savedBooks) {
  const all = []
  for (const book of savedBooks) {
    if (!book.lessonPlan) continue
    for (const module of book.lessonPlan.modules) {
      if (!module.highlights || module.highlights.length === 0) continue
      for (const h of module.highlights) {
        all.push({
          ...h,
          bookTitle: book.title,
          bookAuthor: book.author,
          moduleTitle: module.title,
        })
      }
    }
  }
  return all
}

function HighlightRow({ h }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '12px 0', borderBottom: '1px solid var(--border)',
    }}>
      <span style={{ fontSize: 14, color: 'var(--ink-4)', flexShrink: 0, marginTop: 2 }}>📌</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontFamily: 'var(--font-serif)', fontSize: 15, fontStyle: 'italic',
          color: 'var(--ink-2)', lineHeight: 1.6, marginBottom: 4,
        }}>
          "{h.text}"
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>
          {h.sectionLabel} · {h.bookTitle}
        </p>
      </div>
    </div>
  )
}

function PrincipleCard({ principle, index }) {
  return (
    <div style={{
      background: 'var(--cream-2)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '20px 22px', marginBottom: 12,
    }}>
      <div style={{
        fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 300,
        color: 'var(--border-2)', lineHeight: 1, marginBottom: 10,
        letterSpacing: '-0.02em',
      }}>
        {String(index + 1).padStart(2, '0')}
      </div>
      <p style={{
        fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 400,
        color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.3, marginBottom: 8,
      }}>
        {principle.title}
      </p>
      <p style={{
        fontFamily: 'var(--font-sans)', fontSize: 14,
        color: 'var(--ink-3)', lineHeight: 1.7,
      }}>
        {principle.body}
      </p>
    </div>
  )
}

export default function DistillView({ savedBooks }) {
  const [tab, setTab] = useState('highlights')
  const [principles, setPrinciples] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const highlights = getAllHighlights(savedBooks)

  async function handleDistill() {
    setTab('principles')
    if (principles) return
    setLoading(true)
    setError(null)
    try {
      const result = await distillHighlights(highlights)
      setPrinciples(result.principles)
    } catch (err) {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const tabStyle = (active) => ({
    fontFamily: 'var(--font-sans)', fontSize: 13,
    padding: '5px 14px', borderRadius: 99,
    border: 'none', cursor: 'pointer',
    background: active ? 'var(--ink)' : 'none',
    color: active ? 'var(--cream)' : 'var(--ink-3)',
    transition: 'all 0.15s',
  })

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400,
          color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 4,
        }}>
          My Principles
        </h1>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)' }}>
          {highlights.length} highlight{highlights.length !== 1 ? 's' : ''} from {savedBooks.filter(b => getAllHighlights([b]).length > 0).length} book{savedBooks.filter(b => getAllHighlights([b]).length > 0).length !== 1 ? 's' : ''}
        </p>
      </div>

      {highlights.length === 0 ? (
        <div style={{
          padding: '48px 24px', textAlign: 'center',
          border: '1px dashed var(--border)', borderRadius: 10,
        }}>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: 17, color: 'var(--ink-3)', marginBottom: 8 }}>
            No highlights yet
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-4)', maxWidth: '34ch', margin: '0 auto' }}>
            Open a lesson plan, expand a module, and pin the sections that resonate.
          </p>
        </div>
      ) : (
        <>
          {/* Tab bar */}
          <div style={{
            display: 'flex', gap: 4, marginBottom: 24,
            background: 'var(--cream-2)', border: '1px solid var(--border)',
            borderRadius: 99, padding: 4, alignSelf: 'flex-start',
            width: 'fit-content',
          }}>
            <button style={tabStyle(tab === 'highlights')} onClick={() => setTab('highlights')}>
              Pinned highlights
            </button>
            <button style={tabStyle(tab === 'principles')} onClick={handleDistill}>
              My principles
            </button>
          </div>

          {/* Highlights tab */}
          {tab === 'highlights' && (
            <div>
              <div style={{ marginBottom: 24 }}>
                {highlights.map((h) => (
                  <HighlightRow key={h.id} h={h} />
                ))}
              </div>
              <button
                onClick={handleDistill}
                style={{
                  width: '100%', padding: '12px 0',
                  fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                  color: 'var(--cream)', background: 'var(--ink)',
                  border: 'none', borderRadius: 8, cursor: 'pointer',
                  transition: 'opacity 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                ✦ Distill into principles
              </button>
            </div>
          )}

          {/* Principles tab */}
          {tab === 'principles' && (
            <div>
              {loading && (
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
                    Reading your highlights…
                  </p>
                  <style>{`
                    @keyframes bounce {
                      0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
                      40% { transform: translateY(-6px); opacity: 1; }
                    }
                  `}</style>
                </div>
              )}

              {error && (
                <div style={{ padding: '32px 0', textAlign: 'center' }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'oklch(45% 0.15 25)', marginBottom: 12 }}>
                    {error}
                  </p>
                  <button
                    onClick={() => { setPrinciples(null); handleDistill() }}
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

              {principles && !loading && (
                <>
                  <p style={{
                    fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-4)',
                    marginBottom: 20, fontStyle: 'italic',
                  }}>
                    Based on {highlights.length} highlights across your library
                  </p>
                  {principles.map((p, i) => (
                    <PrincipleCard key={i} principle={p} index={i} />
                  ))}
                  <button
                    onClick={() => { setPrinciples(null); handleDistill() }}
                    style={{
                      marginTop: 8,
                      fontFamily: 'var(--font-sans)', fontSize: 13,
                      color: 'var(--ink-4)', background: 'none',
                      border: '1px solid var(--border)', borderRadius: 7,
                      padding: '7px 16px', cursor: 'pointer', transition: 'color 0.15s, border-color 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--ink)'; e.currentTarget.style.borderColor = 'var(--border-2)' }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-4)'; e.currentTarget.style.borderColor = 'var(--border)' }}
                  >
                    ↺ Regenerate
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
