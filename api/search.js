const Anthropic = require('@anthropic-ai/sdk')

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => { data += chunk })
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}) }
      catch (e) { reject(e) }
    })
    req.on('error', reject)
  })
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  let body
  try { body = await parseBody(req) }
  catch { return res.status(400).json({ error: 'Invalid JSON body' }) }

  const { query } = body
  if (!query?.trim()) return res.status(400).json({ error: 'Query required' })

  try {
    const client = new Anthropic({
      apiKey: process.env.EDGESWARM_API_KEY,
      baseURL: 'https://api.edgeswarm.io/compat/anthropic',
    })

    const message = await client.messages.create({
      model: process.env.SWARM_MODEL,
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `You are a non-fiction book recommendation expert. A reader is looking for books that match this description: "${query.trim()}"

Return a JSON array of 6 non-fiction book recommendations. Each item must have exactly these fields:
- "title": the exact book title
- "author": the author's full name
- "reason": one sentence under 18 words explaining why this matches the query

Return ONLY valid JSON — no markdown, no commentary, just the array.`,
      }],
    })

    const text = message.content[0]?.text?.trim() || '[]'
    // Strip any accidental markdown code fences
    const clean = text.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '').trim()
    const books = JSON.parse(clean)
    return res.json({ books })
  } catch (err) {
    console.error('AI search error:', err)
    return res.status(500).json({ error: 'Search failed', detail: err.message })
  }
}
