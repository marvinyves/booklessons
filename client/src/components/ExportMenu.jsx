import { useState, useRef, useEffect } from 'react'
import jsPDF from 'jspdf'

function buildMarkdown(book) {
  const { title, author, lessonPlan } = book
  const modules = lessonPlan?.modules || []
  const lines = [
    `# ${title}`,
    `*by ${author}*`,
    ``,
    `---`,
    ``,
  ]
  modules.forEach((m) => {
    lines.push(`## ${String(m.number).padStart(2, '0')}. ${m.title}`)
    if (m.quickSummary)          lines.push(`\n**Summary:** ${m.quickSummary}`)
    if (m.keyWisdom)             lines.push(`\n> ${m.keyWisdom}`)
    if (m.detailedBreakdown)     lines.push(`\n**Deep Dive:**\n${m.detailedBreakdown}`)
    if (m.dailyReflection)       lines.push(`\n**Reflection:** ${m.dailyReflection}`)
    if (m.deliberatePracticeTask) lines.push(`\n**Practice:** ${m.deliberatePracticeTask}`)
    if (m.notes)                 lines.push(`\n**My Notes:** ${m.notes}`)
    lines.push(`\n---\n`)
  })
  return lines.join('\n')
}

function downloadMarkdown(book) {
  const md = buildMarkdown(book)
  const blob = new Blob([md], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${book.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-lesson-plan.md`
  a.click()
  URL.revokeObjectURL(url)
}

function downloadPDF(book) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const modules = book.lessonPlan?.modules || []
  const margin = 48
  const pageW = doc.internal.pageSize.getWidth()
  const maxW = pageW - margin * 2
  let y = margin

  function checkPage(needed = 20) {
    if (y + needed > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage()
      y = margin
    }
  }

  function addText(text, opts = {}) {
    const { size = 11, bold = false, italic = false, color = [40, 40, 40], indent = 0 } = opts
    doc.setFontSize(size)
    doc.setFont('helvetica', bold ? 'bold' : italic ? 'italic' : 'normal')
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text, maxW - indent)
    checkPage(lines.length * (size * 1.4))
    doc.text(lines, margin + indent, y)
    y += lines.length * (size * 1.4) + (opts.gap ?? 6)
  }

  // Title
  addText(book.title, { size: 22, bold: true, gap: 8 })
  addText(`by ${book.author}`, { size: 13, italic: true, color: [100, 100, 100], gap: 20 })
  doc.setDrawColor(220, 220, 220)
  doc.line(margin, y, pageW - margin, y)
  y += 16

  modules.forEach((m) => {
    checkPage(60)
    addText(`${String(m.number).padStart(2, '0')}. ${m.title}`, { size: 14, bold: true, gap: 8 })
    if (m.keyWisdom) addText(`"${m.keyWisdom}"`, { size: 11, italic: true, color: [60, 120, 100], indent: 12, gap: 10 })
    if (m.quickSummary) addText(m.quickSummary, { size: 10.5, color: [70, 70, 70], gap: 8 })
    if (m.deliberatePracticeTask) {
      addText('Practice:', { size: 9.5, bold: true, color: [120, 120, 120], gap: 2 })
      addText(m.deliberatePracticeTask, { size: 10, color: [70, 70, 70], indent: 8, gap: 10 })
    }
    if (m.notes) {
      addText('My Notes:', { size: 9.5, bold: true, color: [120, 120, 120], gap: 2 })
      addText(m.notes, { size: 10, italic: true, color: [80, 80, 80], indent: 8, gap: 10 })
    }
    checkPage(10)
    doc.setDrawColor(235, 235, 230)
    doc.line(margin, y, pageW - margin, y)
    y += 14
  })

  doc.save(`${book.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-lesson-plan.pdf`)
}

export default function ExportMenu({ book }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleCopyMarkdown() {
    navigator.clipboard.writeText(buildMarkdown(book)).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
    setOpen(false)
  }

  function handlePDF() {
    downloadPDF(book)
    setOpen(false)
  }

  function handleMarkdownFile() {
    downloadMarkdown(book)
    setOpen(false)
  }

  if (!book?.lessonPlan?.modules?.length) return null

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 500,
          color: 'var(--ink-3)', background: 'none',
          border: '1px solid var(--border-2)', borderRadius: 6,
          padding: '6px 12px', cursor: 'pointer',
          transition: 'color 0.15s, border-color 0.15s',
          display: 'flex', alignItems: 'center', gap: 5,
        }}
        onMouseEnter={e => { e.currentTarget.style.color = 'var(--ink)'; e.currentTarget.style.borderColor = 'var(--ink-3)' }}
        onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-3)'; e.currentTarget.style.borderColor = 'var(--border-2)' }}
      >
        {copied ? '✓ Copied' : '↑ Export'}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 6px)',
          background: 'var(--cream)', border: '1px solid var(--border)',
          borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          minWidth: 180, zIndex: 20, overflow: 'hidden',
        }}>
          {[
            { label: 'Copy as Markdown', action: handleCopyMarkdown, hint: 'Paste into Notion, Obsidian…' },
            { label: 'Download .md file', action: handleMarkdownFile, hint: 'Markdown file' },
            { label: 'Download PDF', action: handlePDF, hint: 'Print-ready PDF' },
          ].map(({ label, action, hint }) => (
            <button
              key={label}
              onClick={action}
              style={{
                width: '100%', textAlign: 'left', background: 'none', border: 'none',
                padding: '10px 14px', cursor: 'pointer',
                borderBottom: '1px solid var(--border)',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>{label}</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-4)', marginTop: 1 }}>{hint}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
