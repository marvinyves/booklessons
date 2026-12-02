import { useState, useRef, useEffect } from 'react'
import confetti from 'canvas-confetti'
import QuizModal from './QuizModal'
import QuoteCard from './QuoteCard'
import { generateQuiz } from '../services/quizService'

const STATUS_CONFIG = {
  not_started: { label: 'Not started', dot: 'var(--border-2)',   text: 'var(--ink-3)', next: 'learning',    nextLabel: 'Mark as Learning' },
  learning:    { label: 'Learning',    dot: 'var(--learning)',   text: 'var(--learning)', next: 'practiced', nextLabel: 'Mark as Practiced' },
  practiced:   { label: 'Practiced',   dot: 'var(--practiced)',  text: 'var(--practiced)', next: 'applied', nextLabel: 'Mark as Applied' },
  applied:     { label: 'Applied',     dot: 'var(--applied)',    text: 'var(--applied)', next: 'not_started', nextLabel: 'Reset' },
}

const SECTIONS = [
  { key: 'quickSummary',         label: 'Summary' },
  { key: 'focusedLearningBlock', label: '5-Min Block' },
  { key: 'detailedBreakdown',    label: 'Deep Dive' },
  { key: 'dailyReflection',      label: 'Reflection' },
  { key: 'diffuseThinkingPrompt',label: 'Diffuse Thinking' },
  { key: 'deliberatePracticeTask',label: 'Practice Task' },
  { key: 'keyWisdom',            label: 'Key Wisdom' },
]

export default function ModuleCard({ module, book, onStatusChange, onNotesChange }) {
  const [expanded, setExpanded] = useState(false)
  const [notes, setNotes] = useState(module.notes || '')
  const [quizQuestions, setQuizQuestions] = useState(null)
  const [quizLoading, setQuizLoading] = useState(false)
  const [showQuoteCard, setShowQuoteCard] = useState(false)
  const notesTimer = useRef(null)
  const status = STATUS_CONFIG[module.status] || STATUS_CONFIG.not_started
  const isApplied = module.status === 'applied'

  useEffect(() => {
    setNotes(module.notes || '')
  }, [module.notes])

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
        // quiz failed — just apply directly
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
          fontFamily: 'var(--font-serif)', fontSize: 'var(--module-num-size)', fontWeight: 300,
          color: isApplied ? 'var(--applied)' : 'var(--ink-4)',
          lineHeight: 1, minWidth: 36, flexShrink: 0,
          marginTop: 2,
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
              fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-4)',
              fontStyle: 'italic', lineHeight: 1.4,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              "{module.keyWisdom}"
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          {/* Status indicator */}
          <button
            onClick={cycleStatus}
            disabled={quizLoading}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontFamily: 'var(--font-sans)', fontSize: 12, color: quizLoading ? 'var(--ink-4)' : status.text,
              background: 'none', border: 'none', cursor: quizLoading ? 'default' : 'pointer', padding: 0,
              transition: 'opacity 0.15s',
            }}
          >
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: quizLoading ? 'var(--border-2)' : status.dot, flexShrink: 0 }} />
            {quizLoading ? 'Loading quiz…' : status.label}
          </button>

          {/* Expand chevron */}
          <span style={{
            color: 'var(--ink-4)', fontSize: 11, lineHeight: 1,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            display: 'block',
          }}>
            ▾
          </span>
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="module-expanded-content" style={{ paddingBottom: 28, paddingLeft: 56 }}>
          {SECTIONS.map(({ key, label }) =>
            module[key] ? (
              <div key={key} style={{ marginBottom: 24 }}>
                <p style={{
                  fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
                  color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em',
                  marginBottom: 7,
                }}>
                  {label}
                </p>
                <p style={{
                  fontFamily: key === 'keyWisdom' ? 'var(--font-serif)' : 'var(--font-sans)',
                  fontSize: key === 'keyWisdom' ? 17 : 14,
                  fontStyle: key === 'keyWisdom' ? 'italic' : 'normal',
                  fontWeight: key === 'keyWisdom' ? 400 : 400,
                  color: 'var(--ink-2)', lineHeight: 1.7,
                  maxWidth: '60ch', whiteSpace: 'pre-wrap',
                }}>
                  {module[key]}
                </p>
              </div>
            ) : null
          )}

          {/* Notes field */}
          <div style={{ marginBottom: 24 }}>
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
              color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em',
              marginBottom: 7,
            }}>
              Your Notes
            </p>
            <textarea
              value={notes}
              onChange={handleNotesChange}
              placeholder="Your thoughts on this module…"
              rows={3}
              style={{
                width: '100%', maxWidth: '60ch',
                fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink-2)',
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
