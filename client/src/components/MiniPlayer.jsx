import { useTTSContext } from '../contexts/TTSContext'

export default function MiniPlayer({ onNavigate }) {
  const { status, track, pause, resume, stop } = useTTSContext()

  if (status === 'idle' || !track) return null

  return (
    <div style={{
      position: 'fixed',
      bottom: 'calc(60px + env(safe-area-inset-bottom, 0px) + 8px)',
      left: 0, right: 0,
      zIndex: 95,
      padding: '0 12px',
      pointerEvents: 'none',
    }}>
      <div
        style={{
          background: 'oklch(16% 0.012 240)',
          borderRadius: 14,
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          boxShadow: '0 6px 28px rgba(0,0,0,0.28)',
          pointerEvents: 'auto',
        }}
      >
        {/* Animated waveform bars when playing */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 2.5,
          flexShrink: 0, width: 18,
        }}>
          {[0, 1, 2].map(i => (
            <div
              key={i}
              style={{
                width: 3,
                borderRadius: 2,
                background: status === 'playing' ? 'var(--accent)' : 'rgba(255,255,255,0.3)',
                height: status === 'playing' ? undefined : 8,
                animation: status === 'playing'
                  ? `tts-wave 0.9s ease-in-out ${i * 0.15}s infinite alternate`
                  : 'none',
              }}
            />
          ))}
        </div>

        {/* Track info — tap to navigate back to lesson */}
        <button
          onClick={() => track.book && onNavigate && onNavigate(track.book)}
          style={{
            flex: 1, background: 'none', border: 'none', cursor: 'pointer',
            textAlign: 'left', padding: 0, minWidth: 0,
          }}
        >
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 600,
            color: '#fff', letterSpacing: '-0.01em', lineHeight: 1.3,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {track.moduleTitle}
          </p>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 11,
            color: 'rgba(255,255,255,0.5)', lineHeight: 1.3,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {track.bookTitle}
            {track.totalModules > 1 ? ` · ${track.moduleIndex + 1}/${track.totalModules}` : ''}
            {' · tap to return'}
          </p>
        </button>

        {/* Play / Pause */}
        <button
          onClick={status === 'playing' ? pause : resume}
          aria-label={status === 'playing' ? 'Pause' : 'Resume'}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'rgba(255,255,255,0.14)',
            border: 'none', cursor: 'pointer', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 13, lineHeight: 1,
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.24)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
        >
          {status === 'playing' ? '⏸' : '▶'}
        </button>

        {/* Stop */}
        <button
          onClick={stop}
          aria-label="Stop"
          style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'none',
            border: 'none', cursor: 'pointer', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'rgba(255,255,255,0.45)', fontSize: 12, lineHeight: 1,
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.45)'}
        >
          ✕
        </button>
      </div>

      <style>{`
        @keyframes tts-wave {
          0%  { height: 4px; }
          100% { height: 16px; }
        }
      `}</style>
    </div>
  )
}
