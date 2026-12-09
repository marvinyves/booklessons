const norm = (t) => (t || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const { title, author } = req.query
  if (!title) return res.status(400).json({ error: 'Title required' })

  const key = process.env.GOOGLE_BOOKS_API_KEY
  const q = `intitle:${title.split(':')[0]}${author ? ` inauthor:${author.split(/ and |, | & /)[0].trim().split(' ').pop()}` : ''}`
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=10&printType=books${key ? `&key=${key}` : ''}`

  try {
    const response = await fetch(url)
    if (!response.ok) return res.status(502).json({ error: 'Google Books unavailable' })
    const data = await response.json()
    const wanted = norm(title.split(':')[0])
    const volumes = (data.items || []).map((i) => i.volumeInfo).filter((v) => norm(v.title).startsWith(wanted))
    const rated = volumes.filter((v) => v.averageRating).sort((a, b) => (b.ratingsCount || 0) - (a.ratingsCount || 0))[0]
    const best = rated || volumes[0]
    if (!best) return res.json({})

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800')
    return res.json({
      averageRating: rated?.averageRating ?? null,
      ratingsCount: rated?.ratingsCount ?? null,
      description: best.description || null,
      categories: best.categories || [],
      pageCount: best.pageCount || null,
      publishedDate: best.publishedDate || null,
      thumbnail: best.imageLinks?.thumbnail?.replace('http://', 'https://') || null,
    })
  } catch {
    return res.status(502).json({ error: 'Google Books unavailable' })
  }
}
