import { useState, useRef, useEffect, useMemo } from 'react'
import confetti from 'canvas-confetti'
import QuizModal from './QuizModal'
import QuoteCard from './QuoteCard'
import { generateQuiz } from '../services/quizService'
import { useTTSContext } from '../contexts/TTSContext'

const STATUS_CONFIG = {
  not_started: { label: 'Not started', dot: 'var(--border-2)',   text: 'var(--ink-3)', next: 'learning',    nextLabel: 'Mark as Learning' },
  learning:    { label: 'Learning',    dot: 'var(--learning)',   text: 'var(--learning)', next: 'practiced', nextLabel: 'Mark as Practiced' },
  practiced:   { label: 'Practiced',   dot: 'var(--practiced)',  text: 'var(--practiced)', next: 'applied', nextLabel: 'Mark as Applied' },
  applied:     { label: 'Applied',     dot: 'var(--applied)',    text: 'var(--applied)', next: 'not_started', nextLabel: 'Reset' },
}

const SECTIONS = [
  { key: 'quickSummary',          label: 'Summary',          icon: '◈', color: 'oklch(42% 0.12 168)'  },
  { key: 'focusedLearningBlock',  label: 'Reading Block',    icon: '◷', color: 'oklch(45% 0.13 240)'  },
  { key: 'detailedBreakdown',     label: 'Deep Dive',        icon: '⬡', color: 'oklch(42% 0.12 65)'   },
  { key: 'dailyReflection',       label: 'Reflection',       icon: '◎', color: 'oklch(42% 0.11 310)'  },
  { key: 'diffuseThinkingPrompt', label: 'Diffuse Thinking', icon: '〰', color: 'oklch(40% 0.10 200)'  },
  { key: 'deliberatePracticeTask',label: 'Practice Task',    icon: '◉', color: 'oklch(38% 0.12 155)'  },
  { key: 'keyWisdom',             label: 'Key Wisdom',       icon: '✦', color: 'oklch(40% 0.10 60)'   },
]

function parseDeepDive(text) {
  const parts = text.split(/\*\*([^*]+)\*\*:?\s*/g)
  if (parts.length <= 1) return [{ label: null, body: text.trim() }]
  const chunks = []
  if (parts[0].trim()) chunks.push({ label: null, body: parts[0].trim() })
  for (let i = 1; i < parts.length; i += 2) {
    chunks.push({ label: parts[i], body: (parts[i + 1] || '').trim() })
  }
  return chunks
}

export default function ModuleCard({ module, book, textSize = 14, onStatusChange, onNotesChange, onHighlightsChange }) {
  const [expanded, setExpanded] = useState(false)
  const [notes, setNotes] = useState(module.notes || '')
  const [highlights, setHighlights] = useState(module.highlights || [])
  const [hoveredSection, setHoveredSection] = useState(null)
  const [quizQuestions, setQuizQuestions] = useState(null)
  const [quizLoading, setQuizLoading] = useState(false)
  const [showQuoteCard, setShowQuoteCard] = useState(false)
  const notesTimer = useRef(null)
  const status = STATUS_CONFIG[module.status] || STATUS_CONFIG.not_started
  const isApplied = module.status === 'applied'

  const ttsSegments = [
    module.title && { text: module.title },
    module.quickSummary && { text: module.quickSummary },
    module.detailedBreakdown && { text: module.detailedBreakdown },
    module.keyWisdom && { text: module.keyWisdom },
    module.dailyReflection && { text: module.dailyReflection },
    module.deliberatePracticeTask && { text: module.deliberatePracticeTask },
  ].filter(Boolean)
  const { status: globalTtsStatus, track, startTrack, pause: ttsPause, resume: ttsResume } = useTTSContext()
  const isThisModule = track?.moduleId === module.id
  const ttsStatus = isThisModule ? globalTtsStatus : 'idle'

  function handleTtsClick(e) {
    e.stopPropagation()
    if (isThisModule && globalTtsStatus === 'playing') {
      ttsPause()
    } else if (isThisModule && globalTtsStatus === 'paused') {
      ttsResume()
    } else {
      startTrack(ttsSegments, {
        moduleId: module.id,
        moduleTitle: module.title,
        bookTitle: book?.title,
        book,
      })
    }
  }

  useEffect(() => {
    setNotes(module.notes || '')
  }, [module.notes])

  useEffect(() => {
    setHighlights(module.highlights || [])
  }, [module.highlights])

  function fireConfetti() {
    confetti({
      particleCount: 60,
      spread: 55,
      origin: { y: 0.6 },
      colors: ['#2d9c78', '#5bb89a', '#a8dfd0', '#f5c842'],
      scalar: 0.85,
    })
  }

  async function cycleStatus(e) {
    e.stopPropagation()
    const nextStatus = status.next
    if (nextStatus === 'applied') {
      setQuizLoading(true)
      try {
        const questions = await generateQuiz(module)
        setQuizQuestions(questions)
      } catch {
        fireConfetti()
        onStatusChange(module.id, 'applied')
      } finally {
        setQuizLoading(false)
      }
      return
    }
    onStatusChange(module.id, nextStatus)
  }

  function handleQuizPass() {
    setQuizQuestions(null)
    fireConfetti()
    onStatusChange(module.id, 'applied')
  }

  function handleNotesChange(e) {
    const val = e.target.value
    setNotes(val)
    clearTimeout(notesTimer.current)
    notesTimer.current = setTimeout(() => onNotesChange?.(module.id, val), 600)
  }

  function toggleHighlight(sectionKey, sectionLabel, text) {
    const existing = highlights.find((h) => h.sectionKey === sectionKey)
    let next
    if (existing) {
      next = highlights.filter((h) => h.sectionKey !== sectionKey)
    } else {
      next = [...highlights, {
        id: crypto.randomUUID(),
        sectionKey,
        sectionLabel,
        text,
        savedAt: new Date().toISOString(),
      }]
    }
    setHighlights(next)
    onHighlightsChange?.(module.id, next)
  }

  function removeHighlight(sectionKey) {
    const next = highlights.filter((h) => h.sectionKey !== sectionKey)
    setHighlights(next)
    onHighlightsChange?.(module.id, next)
  }

  return (
    <>
    {quizQuestions && (
      <QuizModal
        module={module}
        questions={quizQuestions}
        onClose={() => setQuizQuestions(null)}
        onPass={handleQuizPass}
      />
    )}
    {showQuoteCard && (
      <QuoteCard
        module={module}
        book={book}
        onClose={() => setShowQuoteCard(false)}
      />
    )}
    <div style={{
      borderBottom: '1px solid var(--border)',
      background: isApplied ? 'oklch(96.5% 0.010 168 / 0.4)' : 'transparent',
      transition: 'background 0.2s',
    }}>
      {/* Header row */}
      <div onClick={() => setExpanded(v => !v)} className="module-row">
        {/* Large editorial number */}
        <div style={{
          fontFamily: 'var(--font-serif)', fontSize: 42, fontWeight: 300,
          color: isApplied ? 'var(--applied)' : 'var(--ink-3)',
          lineHeight: 1, minWidth: 52, flexShrink: 0,
          transition: 'color 0.2s',
        }}>
          {String(module.number).padStart(2, '0')}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 400,
            color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.3,
            marginBottom: expanded ? 0 : 5,
          }}>
            {module.title}
          </h3>
          {!expanded && module.keyWisdom && (
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-2)',
              fontStyle: 'italic', lineHeight: 1.4,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              <span style={{ color: 'var(--accent)', fontSize: 16, lineHeight: 1, verticalAlign: '-1px', marginRight: 1, fontStyle: 'normal' }}>"</span>{module.keyWisdom}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
          {highlights.length > 0 && (
            <span title={`${highlights.length} pinned`} style={{
              fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--accent)',
              background: 'var(--accent-light)', borderRadius: 99,
              padding: '2px 7px', fontWeight: 600,
            }}>
              📌 {highlights.length}
            </span>
          )}
          {/* TTS play/pause per module */}
          <button
            onClick={handleTtsClick}
            title={ttsStatus === 'playing' ? 'Pause audio' : ttsStatus === 'paused' ? 'Resume audio' : 'Listen to this module'}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 28, height: 28, borderRadius: '50%',
              background: ttsStatus !== 'idle' ? 'var(--accent)' : 'var(--cream-3)',
              border: ttsStatus !== 'idle' ? 'none' : '1px solid var(--border)',
              cursor: 'pointer', flexShrink: 0,
              color: ttsStatus !== 'idle' ? '#fff' : 'var(--ink-3)',
              fontSize: 11, lineHeight: 1,
              transition: 'background 0.15s, color 0.15s',
            }}
            onMouseEnter={e => { if (ttsStatus === 'idle') { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)' } }}
            onMouseLeave={e => { if (ttsStatus === 'idle') { e.currentTarget.style.background = 'var(--cream-3)'; e.currentTarget.style.color = 'var(--ink-3)' } }}
          >
            {ttsStatus === 'playing' ? '⏸' : '▶'}
          </button>
          {/* Status indicator */}
          <button
            onClick={cycleStatus}
            disabled={quizLoading}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              fontFamily: 'var(--font-sans)', fontSize: 13, color: quizLoading ? 'var(--ink-4)' : status.text,
              background: 'none', border: 'none', cursor: quizLoading ? 'default' : 'pointer', padding: 0,
              transition: 'opacity 0.15s',
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: quizLoading ? 'var(--border-2)' : status.dot, flexShrink: 0 }} />
            {quizLoading ? 'Loading quiz…' : status.label}
          </button>

          {/* TTS play/pause button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              tts.status === 'playing' ? tts.pause() : tts.play()
            }}
            title={tts.status === 'playing' ? 'Pause reading' : 'Read aloud'}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px',
              color: tts.status !== 'idle' ? 'var(--accent)' : 'var(--ink-3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, lineHeight: 1,
              transition: 'color 0.15s',
            }}
          >
            {tts.status === 'playing' ? '⏸' : '▶'}
          </button>

          {/* Expand chevron */}
          <span style={{
            color: 'var(--ink-3)', fontSize: 15, lineHeight: 1,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            display: 'block',
          }}>
            ▾
          </span>
        </div>
      </div>

      {/* Now reading strip */}
      {tts.status !== 'idle' && ttsLabel && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          paddingLeft: 56, paddingRight: 16, paddingBottom: 6,
        }}>
          <span style={{
            fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--accent)',
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <span style={{ animation: 'spin 1.2s linear infinite', display: 'inline-block', fontSize: 10 }}>◉</span>
            Now reading: {ttsLabel}
          </span>
          <button
            onClick={tts.stop}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)',
            }}
          >
            Stop
          </button>
        </div>
      )}

      {/* Expanded content */}
      {expanded && (
        <div className="module-expanded-content" style={{ paddingBottom: 28, paddingLeft: 56 }}>

          {/* Highlights panel */}
          {highlights.length > 0 && (
            <div style={{
              marginBottom: 24,
              background: 'var(--accent-light)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '14px 16px',
              maxWidth: '60ch',
            }}>
              <p style={{
                fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
                color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.09em',
                marginBottom: 12,
              }}>
                📌 Pinned highlights
              </p>
              {highlights.map((h) => (
                <div key={h.id} style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: 10, marginTop: 10,
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
                      color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.08em',
                      marginBottom: 4,
                    }}>
                      {h.sectionLabel}
                    </p>
                    <p style={{
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-2)',
                      lineHeight: 1.5,
                      overflow: 'hidden',
                      display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',
                    }}>
                      {h.text}
                    </p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeHighlight(h.sectionKey) }}
                    title="Remove pin"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 12, color: 'var(--ink-4)', padding: '2px 4px',
                      flexShrink: 0, lineHeight: 1,
                      transition: 'color 0.12s',
                    }}
                    onMouseEnter={e => e.target.style.color = 'oklch(45% 0.15 25)'}
                    onMouseLeave={e => e.target.style.color = 'var(--ink-4)'}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {SECTIONS.map(({ key, label, icon, color }) =>
            module[key] ? (
              <div
                key={key}
                style={{ marginBottom: 24, position: 'relative' }}
                onMouseEnter={() => setHoveredSection(key)}
                onMouseLeave={() => setHoveredSection(null)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                  <p style={{
                    fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 700,
                    color, textTransform: 'uppercase', letterSpacing: '0.07em',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}>
                    <span style={{ fontSize: 12, lineHeight: 1, textTransform: 'none', letterSpacing: 0 }}>{icon}</span>
                    {label}
                  </p>
                  {key === 'focusedLearningBlock' && (() => {
                    const m = module[key].match(/(?:pp\.?\s*|pages?\s+|p\.\s*)(\d+)(?:\s*[-–—]\s*(\d+))?/i)
                    if (!m) return null
                    const range = m[2] ? `${m[1]}–${m[2]}` : m[1]
                    return (
                      <span style={{
                        fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
                        color: 'oklch(45% 0.13 240)', background: 'oklch(45% 0.13 240 / 0.08)',
                        border: '1px solid oklch(45% 0.13 240 / 0.2)',
                        borderRadius: 4, padding: '1px 6px', letterSpacing: '0.03em',
                      }}>
                        pp. {range}
                      </span>
                    )
                  })()}
                  {(hoveredSection === key || highlights.some(h => h.sectionKey === key)) && (
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleHighlight(key, label, module[key]) }}
                      title={highlights.some(h => h.sectionKey === key) ? 'Remove pin' : 'Pin this section'}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: 13, padding: '1px 3px', lineHeight: 1,
                        opacity: highlights.some(h => h.sectionKey === key) ? 1 : 0.5,
                        transition: 'opacity 0.12s, transform 0.12s',
                        transform: highlights.some(h => h.sectionKey === key) ? 'rotate(-15deg)' : 'none',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.opacity = '1' }}
                      onMouseLeave={e => { e.currentTarget.style.opacity = highlights.some(h => h.sectionKey === key) ? '1' : '0.5' }}
                    >
                      📌
                    </button>
                  )}
                </div>
                {key === 'detailedBreakdown' ? (
                  <div style={{ maxWidth: '60ch', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {parseDeepDive(module[key]).map((chunk, i) => (
                      <div key={i}>
                        {chunk.label && (
                          <p style={{
                            fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 700,
                            color: 'oklch(42% 0.12 65)', textTransform: 'uppercase',
                            letterSpacing: '0.07em', marginBottom: 3,
                          }}>
                            {chunk.label}
                          </p>
                        )}
                        <p style={{
                          fontFamily: 'var(--font-sans)', fontSize: textSize,
                          color: 'var(--ink-2)', lineHeight: 1.7, margin: 0,
                        }}>
                          {chunk.body}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : key === 'keyWisdom' ? (
                  <div style={{
                    borderLeft: '3px solid oklch(40% 0.10 60)',
                    background: 'oklch(40% 0.10 60 / 0.06)',
                    borderRadius: '0 8px 8px 0',
                    padding: '10px 14px',
                    maxWidth: '60ch',
                  }}>
                    <p style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: textSize + 3,
                      fontStyle: 'italic',
                      fontWeight: 400,
                      color: 'var(--ink)', lineHeight: 1.7,
                      whiteSpace: 'pre-wrap', margin: 0,
                    }}>
                      {module[key]}
                    </p>
                  </div>
                ) : (
                  <p style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: textSize,
                    fontWeight: 400,
                    color: 'var(--ink-2)', lineHeight: 1.7,
                    maxWidth: '60ch', whiteSpace: 'pre-wrap',
                  }}>
                    {module[key]}
                  </p>
                )}
              </div>
            ) : null
          )}

          {/* Notes field */}
          <div style={{ marginBottom: 24 }}>
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 700,
              color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.07em',
              marginBottom: 7, display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <span style={{ fontSize: 12, lineHeight: 1, textTransform: 'none', letterSpacing: 0 }}>✎</span>
              Your Notes
            </p>
            <textarea
              value={notes}
              onChange={handleNotesChange}
              placeholder="Your thoughts on this module…"
              rows={3}
              style={{
                width: '100%', maxWidth: '60ch',
                fontFamily: 'var(--font-sans)', fontSize: textSize, color: 'var(--ink-2)',
                background: 'var(--cream-2)', border: '1px solid var(--border)',
                borderRadius: 6, padding: '8px 12px', resize: 'vertical',
                lineHeight: 1.6, outline: 'none',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              onClick={e => e.stopPropagation()}
            />
            {notes && (
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)', marginTop: 4 }}>
                ✓ Saved
              </p>
            )}
          </div>

          {/* Share quote card */}
          {module.keyWisdom && (
            <button
              onClick={e => { e.stopPropagation(); setShowQuoteCard(true) }}
              style={{
                marginBottom: 10,
                fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 500,
                color: 'var(--ink-4)',
                background: 'none', border: '1px solid var(--border)',
                cursor: 'pointer', padding: '5px 12px', borderRadius: 6,
                transition: 'color 0.15s, border-color 0.15s',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--ink-2)'; e.currentTarget.style.borderColor = 'var(--border-2)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-4)'; e.currentTarget.style.borderColor = 'var(--border)' }}
            >
              ✦ Share insight
            </button>
          )}

          <button
            onClick={(e) => { cycleStatus(e) }}
            disabled={quizLoading}
            style={{
              marginTop: 4,
              fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 500,
              color: status.text === 'var(--ink-3)' ? 'var(--accent)' : status.text,
              background: 'none', border: `1px solid ${status.dot === 'var(--border-2)' ? 'var(--border-2)' : status.dot}`,
              cursor: quizLoading ? 'default' : 'pointer',
              padding: '6px 14px', borderRadius: 6,
              opacity: quizLoading ? 0.6 : 1,
              transition: 'opacity 0.15s',
            }}
          >
            {quizLoading ? 'Generating quiz…' : status.nextLabel}
          </button>
        </div>
      )}
    </div>
    </>
  )
}
