import { API_BASE } from './api.js'

export async function searchBooks(query) {
  const res = await fetch(`${API_BASE}/api/books?q=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error('Failed to search books')
  return res.json()
}

export async function aiSearchBooks(query) {
  const res = await fetch(`${API_BASE}/api/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  if (!res.ok) throw new Error('AI search failed')
  const data = await res.json()
  // Normalize to same shape BookCard expects
  return (data.books || []).map((b, i) => ({
    id: `ai-${i}-${b.title.toLowerCase().replace(/\s+/g, '-')}`,
    title: b.title,
    author: b.author,
    reason: b.reason,
  }))
}
