import { useState, useEffect } from 'react'
import { fetchRecommendations, getCachedRecommendations } from '../services/recommendationsService'

function RecommendationCard({ rec, onBuildPlan, onViewDetail }) {
  const initials = rec.title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  const coverFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(rec.title)}&background=d4e8e3&color=1a4a40&size=120&font-size=0.3&bold=true`

  return (
    <div style={{
      flexShrink: 0,
      width: 148,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}>
      {/* Cover */}
      <div style={{ position: 'relative' }}>
        <img
          src={coverFallback}
          alt={rec.title}
          onClick={() => onViewDetail?.({ id: rec.title.toLowerCase().replace(/\s+/g, '-'), title: rec.title, author: rec.author })}
          style={{
            width: 148, height: 200,
            objectFit: 'cover',
            borderRadius: 6,
            background: 'var(--cream-3)',
            boxShadow: '2px 4px 12px oklch(18% 0.015 65 / 0.12)',
            display: 'block',
            cursor: onViewDetail ? 'pointer' : 'default',
          }}
        />
        {/* "Based on" pill */}
        <div style={{
          position: 'absolute', bottom: 8, left: 8, right: 8,
          background: 'oklch(18% 0.015 65 / 0.72)',
          backdropFilter: 'blur(4px)',
          borderRadius: 4,
          padding: '3px 6px',
          fontFamily: 'var(--font-sans)', fontSize: 9.5, fontWeight: 500,
          color: 'oklch(96% 0.01 75)',
          letterSpacing: '0.01em',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          Because you read: {rec.basedOn}
        </div>
      </div>

      {/* Meta */}
      <div>
        <p style={{
          fontFamily: 'var(--font-serif)', fontSize: 13, fontWeight: 400,
          color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.3,
          marginBottom: 2,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {rec.title}
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)', marginBottom: 6 }}>
          {rec.author}
        </p>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-3)', lineHeight: 1.45,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {rec.reason}
        </p>
      </div>

      <button
        onClick={() => onBuildPlan({ id: rec.title.toLowerCase().replace(/\s+/g, '-'), title: rec.title, author: rec.author })}
        style={{
          fontFamily: 'var(--font-sans)', fontSize: 11.5, fontWeight: 500,
          color: 'var(--accent)',
          background: 'var(--accent-light)',
          border: 'none', cursor: 'pointer',
          padding: '6px 0', borderRadius: 6,
          textAlign: 'center',
          transition: 'background 0.15s',
          marginTop: 'auto',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'oklch(90% 0.06 168)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--accent-light)'}
      >
        Lesson Plan →
      </button>
    </div>
  )
}

export default function RecommendationsShelf({ savedBooks, onBuildPlan, onViewDetail }) {
  const [recs, setRecs] = useState(() => getCachedRecommendations(savedBooks) || [])
  const [loading, setLoading] = useState(recs.length === 0)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cached = getCachedRecommendations(savedBooks)
    if (cached) {
      setRecs(cached)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    fetchRecommendations(savedBooks)
      .then(r => { setRecs(r); setLoading(false) })
      .catch(() => { setError('Could not load recommendations'); setLoading(false) })
  }, [savedBooks.map(b => b.id).sort().join(',')])

  if (error) return null

  return (
    <div style={{ marginTop: 48 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{
          fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 400,
          color: 'var(--ink)', letterSpacing: '-0.01em',
        }}>
          You might like…
        </h2>
        {!loading && recs.length > 0 && (
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>
            Based on your library
          </span>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
          {[1,2,3,4,5].map(i => (
            <div key={i} style={{
              flexShrink: 0, width: 148,
              height: 200, borderRadius: 6,
              background: 'var(--cream-3)',
              animation: 'shimmer 1.5s ease-in-out infinite',
            }} />
          ))}
        </div>
      ) : (
        <div style={{
          display: 'flex', gap: 16,
          overflowX: 'auto',
          paddingBottom: 12,
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}>
          {recs.map((rec, i) => (
            <RecommendationCard key={i} rec={rec} onBuildPlan={onBuildPlan} onViewDetail={onViewDetail} />
          ))}
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  )
}
