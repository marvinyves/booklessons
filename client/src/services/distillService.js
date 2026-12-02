const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function distillHighlights(highlights) {
  const res = await fetch(`${API_BASE}/api/distill`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ highlights }),
  })
  if (!res.ok) throw new Error('Failed to distill highlights')
  return res.json()
}
