import { useState, useRef } from 'react'

const TEMPLATES = [
  { id: 'forest',  bg: ['#1a3d2f', '#2d6b4f'], text: '#e8f5ef', accent: '#7ecfaa' },
  { id: 'night',   bg: ['#0f1724', '#1a2a44'], text: '#e8edf5', accent: '#7eaadf' },
  { id: 'warm',    bg: ['#3d2a1a', '#6b4a2d'], text: '#f5ede8', accent: '#dfaa7e' },
  { id: 'minimal', bg: ['#f9f7f4', '#ede9e3'], text: '#1a1814', accent: '#2d9c78' },
]

function drawCard(canvas, { quote, bookTitle, author, coverSrc, template, format }) {
  const ctx = canvas.getContext('2d')
  const W = canvas.width
  const H = canvas.height
  const pad = W * 0.09

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W * 0.4, H)
  grad.addColorStop(0, template.bg[0])
  grad.addColorStop(1, template.bg[1])
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Subtle texture overlay
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  for (let i = 0; i < H; i += 4) {
    ctx.fillRect(0, i, W, 1)
  }

  // Accent line
  ctx.fillStyle = template.accent
  ctx.fillRect(pad, format === 'story' ? H * 0.42 : H * 0.38, W * 0.06, 2)

  // Quote text
  ctx.fillStyle = template.text
  ctx.font = `italic ${W * 0.055}px Georgia, serif`
  ctx.textAlign = 'left'
  const quoteY = format === 'story' ? H * 0.45 : H * 0.42
  wrapText(ctx, `"${quote}"`, pad, quoteY, W - pad * 2, W * 0.072)

  // Book info at bottom
  const bottomY = H - pad * 1.4
  if (coverSrc) {
    try {
      ctx.drawImage(coverSrc, pad, bottomY - W * 0.07, W * 0.055, W * 0.077)
    } catch {}
  }
  const textX = coverSrc ? pad + W * 0.075 : pad
  ctx.font = `600 ${W * 0.032}px Figtree, system-ui, sans-serif`
  ctx.fillStyle = template.text
  ctx.fillText(bookTitle, textX, bottomY - W * 0.03)
  ctx.font = `${W * 0.028}px Figtree, system-ui, sans-serif`
  ctx.fillStyle = template.accent
  ctx.fillText(author, textX, bottomY)

  // App watermark
  ctx.font = `${W * 0.025}px Figtree, system-ui, sans-serif`
  ctx.fillStyle = template.accent + '88'
  ctx.textAlign = 'right'
  ctx.fillText('Lesson Leafs', W - pad, H - pad * 0.5)
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ')
  let line = ''
  let currentY = y
  for (const word of words) {
    const test = line + word + ' '
    if (ctx.measureText(test).width > maxW && line !== '') {
      ctx.fillText(line.trim(), x, currentY)
      line = word + ' '
      currentY += lineH
    } else {
      line = test
    }
  }
  ctx.fillText(line.trim(), x, currentY)
}

export default function QuoteCard({ module, book, onClose }) {
  const [format, setFormat] = useState('story')
  const [templateIdx, setTemplateIdx] = useState(0)
  const [generated, setGenerated] = useState(false)
  const [imageUrl, setImageUrl] = useState(null)
  const canvasRef = useRef(null)

  const template = TEMPLATES[templateIdx]
  const quote = module.keyWisdom || module.quickSummary?.slice(0, 120) || module.title

  const dims = { story: [1080, 1920], square: [1080, 1080] }
  const [W, H] = dims[format]

  function generate() {
    const canvas = canvasRef.current
    canvas.width = W
    canvas.height = H

    const coverImg = new window.Image()
    coverImg.crossOrigin = 'anonymous'
    coverImg.onload = () => {
      drawCard(canvas, { quote, bookTitle: book.title, author: book.author, coverSrc: coverImg, template, format })
      setImageUrl(canvas.toDataURL('image/png'))
      setGenerated(true)
    }
    coverImg.onerror = () => {
      drawCard(canvas, { quote, bookTitle: book.title, author: book.author, coverSrc: null, template, format })
      setImageUrl(canvas.toDataURL('image/png'))
      setGenerated(true)
    }
    coverImg.src = book.coverImage || ''
    if (!book.coverImage) {
      drawCard(canvas, { quote, bookTitle: book.title, author: book.author, coverSrc: null, template, format })
      setImageUrl(canvas.toDataURL('image/png'))
      setGenerated(true)
    }
  }

  async function handleShare() {
    if (!imageUrl) return
    const blob = await (await fetch(imageUrl)).blob()
    const file = new File([blob], 'lesson-insight.png', { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: `Key insight from ${book.title}` })
    } else {
      const a = document.createElement('a')
      a.href = imageUrl
      a.download = `lesson-insight-${module.number}.png`
      a.click()
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: 'var(--cream)', borderRadius: 12,
        maxWidth: 460, width: '100%', maxHeight: '90vh', overflowY: 'auto',
        padding: '24px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 3 }}>Share Insight</p>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: 15, color: 'var(--ink)', fontStyle: 'italic' }}>"{quote}"</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--ink-4)', padding: '0 0 0 12px' }}>✕</button>
        </div>

        {/* Format picker */}
        <div style={{ marginBottom: 14 }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Format</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['story', 'Story (9:16)'], ['square', 'Square (1:1)']].map(([val, label]) => (
              <button key={val} onClick={() => { setFormat(val); setGenerated(false) }} style={{
                fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 500,
                padding: '5px 12px', borderRadius: 6, cursor: 'pointer',
                border: `1.5px solid ${format === val ? 'var(--accent)' : 'var(--border)'}`,
                color: format === val ? 'var(--accent-text)' : 'var(--ink-3)',
                background: format === val ? 'var(--accent-light)' : 'none',
                transition: 'all 0.12s',
              }}>{label}</button>
            ))}
          </div>
        </div>

        {/* Template picker */}
        <div style={{ marginBottom: 18 }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Style</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {TEMPLATES.map((t, i) => (
              <button key={t.id} onClick={() => { setTemplateIdx(i); setGenerated(false) }} style={{
                width: 32, height: 32, borderRadius: 6, cursor: 'pointer',
                background: `linear-gradient(135deg, ${t.bg[0]}, ${t.bg[1]})`,
                border: templateIdx === i ? '2.5px solid var(--accent)' : '2px solid transparent',
                outline: templateIdx === i ? '2px solid var(--accent-light)' : 'none',
                transition: 'outline 0.12s',
              }} />
            ))}
          </div>
        </div>

        {/* Hidden canvas */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Preview */}
        {generated && imageUrl && (
          <div style={{ marginBottom: 16, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <img src={imageUrl} alt="Quote card preview" style={{ width: '100%', display: 'block' }} />
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={generate} style={{
            flex: 1,
            fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: 600,
            color: '#fff', background: 'var(--accent)',
            border: 'none', borderRadius: 8, padding: '10px',
            cursor: 'pointer',
          }}>
            {generated ? '↺ Regenerate' : '✦ Generate Card'}
          </button>
          {generated && (
            <button onClick={handleShare} style={{
              flex: 1,
              fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: 600,
              color: 'var(--accent-text)', background: 'var(--accent-light)',
              border: '1.5px solid var(--accent)', borderRadius: 8, padding: '10px',
              cursor: 'pointer',
            }}>
              {typeof navigator !== 'undefined' && navigator.canShare ? '↑ Share' : '↓ Download'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
