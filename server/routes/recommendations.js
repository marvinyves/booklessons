import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = express.Router()

router.post('/', async (req, res) => {
  const { books } = req.body
  if (!books || books.length === 0) return res.status(400).json({ error: 'Books array required' })

  const bookList = books.map(b => `"${b.title}" by ${b.author}`).join(', ')

  const prompt = `A reader has these non-fiction books in their library: ${bookList}.

Based on the themes, subjects, and authors in their library, recommend exactly 5 non-fiction books they would genuinely love — books they don't already have.

Focus on books that:
- Share similar ideas, frameworks, or worldviews
- Would naturally complement their existing reading
- Are acclaimed, well-regarded non-fiction titles

For each book, note which book in their library inspired this recommendation (the "basedOn" field).

Return ONLY valid JSON, no markdown:
{
  "recommendations": [
    {
      "title": "exact book title",
      "author": "Author Name",
      "reason": "one sentence on why they'd love this",
      "basedOn": "title of their book that inspired this"
    }
  ]
}`

  try {
    const client = new Anthropic({
      apiKey: process.env.EDGESWARM_API_KEY,
      baseURL: 'https://api.edgeswarm.io/compat/anthropic',
    })

    const message = await client.messages.create({
      model: process.env.SWARM_MODEL || 'edgeswarm-auto',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].text
    const clean = raw.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '').trim()
    res.json(JSON.parse(clean))
  } catch (err) {
    console.error('Recommendations error:', err)
    res.status(500).json({ error: 'Failed to generate recommendations' })
  }
})

export default router
