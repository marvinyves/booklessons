import { useState } from 'react'

// Parse Kindle .txt export (My Clippings format)
function parseKindleClippings(text) {
  const books = {}
  // Split on the separator line
  const entries = text.split(/={5,}/).map(s => s.trim()).filter(Boolean)

  for (const entry of entries) {
    const lines = entry.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length < 2) continue

    // First line: "Book Title (Author Name)" or just "Book Title"
    const titleLine = lines[0]
    const authorMatch = titleLine.match(/^(.*?)\s*\(([^)]+)\)\s*$/)
    const title = authorMatch ? authorMatch[1].trim() : titleLine
    const author = authorMatch ? authorMatch[2].trim() : ''

    // Second line: metadata (Highlight / Note / Bookmark)
    const meta = lines[1]
    const isHighlight = /highlight/i.test(meta)
    const isNote = /note/i.test(meta)
    if (!isHighlight && !isNote) continue

    // Remaining lines are the content
    const content = lines.slice(2).join(' ').trim()
    if (!content || content.length < 5) continue

    const key = title.toLowerCase()
    if (!books[key]) books[key] = { title, author, highlights: [], notes: [] }
    if (isNote) books[key].notes.push(content)
    else books[key].highlights.push(content)
  }

  return Object.values(books)
}

// Try to match a parsed book to a saved book (fuzzy title match)
function matchBook(parsedTitle, savedBooks) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const pn = norm(parsedTitle)
  return savedBooks.find(b => {
    const bn = norm(b.title)
    return bn === pn || bn.includes(pn) || pn.includes(bn)
  })
}

export default function KindleImport({ savedBooks, onImport, onClose }) {
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [importing, setImporting] = useState(false)
  const [done, setDone] = useState(false)

  function handleParse() {
    const results = parseKindleClippings(text)
    const annotated = results.map(r => ({
      ...r,
      matched: matchBook(r.title, savedBooks),
    }))
    setParsed(annotated)
  }

  async function handleImport() {
    setImporting(true)
    for (const item of parsed) {
      if (!item.matched) continue
      onImport(item.matched.id, item.highlights, item.notes)
    }
    setImporting(false)
    setDone(true)
    setTimeout(onClose, 1400)
  }

  const matchedCount = parsed?.filter(p => p.matched).length ?? 0

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'oklch(10% 0.01 240 / 0.5)',
      display: 'flex', alignItems: 'flex-end',
    }}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        width: '100%', maxWidth: 680, margin: '0 auto',
        background: 'var(--cream)', borderRadius: '20px 20px 0 0',
        padding: '24px 24px 40px',
        maxHeight: '88vh', overflowY: 'auto',
        boxShadow: '0 -4px 40px oklch(18% 0.015 65 / 0.14)',
        animation: 'sheet-up 0.28s cubic-bezier(0.32,0.72,0,1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em' }}>
            Import Kindle highlights
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-4)', fontSize: 22, lineHeight: 1, padding: 4 }}>×</button>
        </div>

        {done ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>✅</p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-2)' }}>Highlights imported!</p>
          </div>
        ) : !parsed ? (
          <>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink-3)', lineHeight: 1.6, marginBottom: 16 }}>
              On your Kindle, go to <strong>Settings → Your Account → Manage Your Kindle</strong> and email yourself <em>My Clippings.txt</em> — or find it on the device at <code style={{ background: 'var(--cream-3)', padding: '1px 5px', borderRadius: 4 }}>documents/My Clippings.txt</code>. Paste the contents below.
            </p>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder={'==========\nAtomic Habits (James Clear)\n- Your Highlight on Page 48 | Location 731-734\n\n"You do not rise to the level of your goals..."\n\n=========='}
              rows={10}
              style={{
                width: '100%', boxSizing: 'border-box',
                fontFamily: 'var(--font-sans)', fontSize: 12.5,
                color: 'var(--ink)', background: 'var(--cream-2)',
                border: '1.5px solid var(--border-2)', borderRadius: 10,
                padding: '12px 14px', resize: 'vertical', outline: 'none',
                lineHeight: 1.55,
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border-2)'}
            />
            <button
              onClick={handleParse}
              disabled={text.trim().length < 20}
              style={{
                marginTop: 14, width: '100%',
                fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                background: text.trim().length >= 20 ? 'var(--accent)' : 'var(--cream-3)',
                color: text.trim().length >= 20 ? 'oklch(97% 0.01 75)' : 'var(--ink-4)',
                border: 'none', cursor: text.trim().length >= 20 ? 'pointer' : 'default',
                padding: '13px 0', borderRadius: 10, transition: 'background 0.15s',
              }}
            >
              Parse highlights
            </button>
          </>
        ) : (
          <>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink-3)', marginBottom: 16 }}>
              Found <strong>{parsed.length}</strong> book{parsed.length !== 1 ? 's' : ''} · <strong>{matchedCount}</strong> matched to your library
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {parsed.map((item, i) => (
                <div key={i} style={{
                  background: item.matched ? 'var(--accent-light)' : 'var(--cream-2)',
                  borderRadius: 10, padding: '12px 14px',
                  border: `1.5px solid ${item.matched ? 'oklch(70% 0.08 168)' : 'var(--border)'}`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                    <p style={{ fontFamily: 'var(--font-serif)', fontSize: 14, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
                      {item.title}
                    </p>
                    <span style={{
                      fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600, flexShrink: 0,
                      padding: '2px 8px', borderRadius: 99,
                      background: item.matched ? 'oklch(70% 0.08 168 / 0.2)' : 'var(--cream-3)',
                      color: item.matched ? 'var(--accent-text)' : 'var(--ink-4)',
                    }}>
                      {item.matched ? '✓ matched' : 'not in library'}
                    </span>
                  </div>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)' }}>
                    {item.highlights.length} highlight{item.highlights.length !== 1 ? 's' : ''}{item.notes.length ? ` · ${item.notes.length} note${item.notes.length !== 1 ? 's' : ''}` : ''}
                    {item.matched && <> → <em>{item.matched.title}</em></>}
                  </p>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setParsed(null)} style={{
                flex: 1, fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                background: 'var(--cream-3)', color: 'var(--ink-3)',
                border: 'none', cursor: 'pointer', padding: '13px 0', borderRadius: 10,
              }}>← Back</button>
              <button
                onClick={handleImport}
                disabled={importing || matchedCount === 0}
                style={{
                  flex: 2, fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
                  background: matchedCount > 0 ? 'var(--accent)' : 'var(--cream-3)',
                  color: matchedCount > 0 ? 'oklch(97% 0.01 75)' : 'var(--ink-4)',
                  border: 'none', cursor: matchedCount > 0 ? 'pointer' : 'default',
                  padding: '13px 0', borderRadius: 10, transition: 'background 0.15s',
                }}
              >
                {importing ? 'Importing…' : `Import ${matchedCount} book${matchedCount !== 1 ? 's' : ''}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
