import { API_BASE } from './api.js'

const CACHE_KEY = 'booklearn_recommendations_cache'

function libraryFingerprint(books) {
  return books
    .map(b => b.id)
    .sort()
    .join(',')
}

function loadCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
  } catch {
    return null
  }
}

function saveCache(fingerprint, recommendations) {
  localStorage.setItem(CACHE_KEY, JSON.stringify({ fingerprint, recommendations, ts: Date.now() }))
}

export function getCachedRecommendations(books) {
  const cache = loadCache()
  if (!cache) return null
  const fp = libraryFingerprint(books)
  if (cache.fingerprint !== fp) return null
  // Cache valid for 24 hours
  if (Date.now() - cache.ts > 86400000) return null
  return cache.recommendations
}

export function clearRecommendationsCache() {
  localStorage.removeItem(CACHE_KEY)
}

export async function fetchRecommendations(books) {
  const payload = books.map(b => ({ title: b.title, author: b.author }))
  const res = await fetch(`${API_BASE}/api/recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ books: payload }),
  })
  if (!res.ok) throw new Error('Failed to fetch recommendations')
  const data = await res.json()
  const recs = data.recommendations || []
  saveCache(libraryFingerprint(books), recs)
  return recs
}
