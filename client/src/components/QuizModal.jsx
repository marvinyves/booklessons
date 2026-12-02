import { useState } from 'react'

export default function QuizModal({ module, questions, onClose, onPass }) {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

  if (!questions?.length) return null

  const score = questions.filter((q, i) => answers[i] === q.correct).length
  const passed = score >= 2

  function handleSubmit() {
    if (Object.keys(answers).length < questions.length) return
    setSubmitted(true)
    if (passed) setTimeout(() => onPass?.(), 1200)
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: 'var(--cream)', borderRadius: 12,
        maxWidth: 540, width: '100%', maxHeight: '90vh', overflowY: 'auto',
        padding: '28px 28px 24px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 4 }}>
              Quick Check
            </p>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
              {module.title}
            </h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--ink-4)', padding: '0 0 0 12px', lineHeight: 1 }}>✕</button>
        </div>

        {!submitted ? (
          <>
            {questions.map((q, qi) => (
              <div key={qi} style={{ marginBottom: 24 }}>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, color: 'var(--ink)', marginBottom: 10, lineHeight: 1.5 }}>
                  {qi + 1}. {q.question}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {Object.entries(q.options).map(([key, label]) => {
                    const selected = answers[qi] === key
                    return (
                      <button
                        key={key}
                        onClick={() => setAnswers(a => ({ ...a, [qi]: key }))}
                        style={{
                          textAlign: 'left', background: selected ? 'var(--accent-light)' : 'var(--cream-2)',
                          border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                          borderRadius: 7, padding: '8px 12px', cursor: 'pointer',
                          fontFamily: 'var(--font-sans)', fontSize: 13.5, color: selected ? 'var(--accent-text)' : 'var(--ink-2)',
                          transition: 'all 0.12s',
                        }}
                      >
                        <span style={{ fontWeight: 600, marginRight: 8 }}>{key.toUpperCase()}.</span>{label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}

            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < questions.length}
              style={{
                marginTop: 4, width: '100%',
                fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600,
                color: '#fff', background: 'var(--accent)',
                border: 'none', borderRadius: 8, padding: '11px',
                cursor: Object.keys(answers).length < questions.length ? 'default' : 'pointer',
                opacity: Object.keys(answers).length < questions.length ? 0.5 : 1,
                transition: 'opacity 0.15s',
              }}
            >
              Check answers
            </button>
          </>
        ) : (
          <div>
            <div style={{
              textAlign: 'center', padding: '12px 0 20px',
              borderBottom: '1px solid var(--border)', marginBottom: 20,
            }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>{passed ? '✅' : '📖'}</div>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: 20, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
                {score} / {questions.length} correct
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>
                {passed ? 'Nice — marked as Applied.' : 'Review the material and try again when ready.'}
              </p>
            </div>

            {questions.map((q, qi) => {
              const userAnswer = answers[qi]
              const correct = userAnswer === q.correct
              return (
                <div key={qi} style={{ marginBottom: 18 }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500, color: 'var(--ink)', marginBottom: 5 }}>
                    {qi + 1}. {q.question}
                  </p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, marginBottom: 3 }}>
                    <span style={{ color: correct ? 'var(--applied)' : '#c0392b', fontWeight: 600 }}>
                      {correct ? '✓' : '✗'} You chose:
                    </span>{' '}
                    <span style={{ color: 'var(--ink-2)' }}>{q.options[userAnswer]}</span>
                  </p>
                  {!correct && (
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--applied)' }}>
                      ✓ Correct: {q.options[q.correct]}
                    </p>
                  )}
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)', fontStyle: 'italic', marginTop: 4 }}>
                    {q.explanation}
                  </p>
                </div>
              )
            })}

            <button
              onClick={onClose}
              style={{
                marginTop: 8, width: '100%',
                fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: 500,
                color: 'var(--ink-3)', background: 'none',
                border: '1px solid var(--border-2)', borderRadius: 8, padding: '10px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
