import { API_BASE } from './api.js'

export async function searchBooks(query) {
  const res = await fetch(`${API_BASE}/api/books?q=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error('Failed to search books')
  return res.json()
}
