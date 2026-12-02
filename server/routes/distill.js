import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = express.Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

router.post('/', async (req, res) => {
  const { highlights } = req.body
  if (!highlights || highlights.length === 0) {
    return res.status(400).json({ error: 'No highlights provided' })
  }

  const highlightText = highlights
    .map(h => `- "${h.text}" (${h.sectionLabel} · ${h.bookTitle})`)
    .join('\n')

  const prompt = `You are a thoughtful learning coach. A person has pinned these passages from their reading — quotes and ideas that resonated enough to save.

PINNED HIGHLIGHTS:
${highlightText}

Based on what they've chosen to save, distill 4–6 personal principles this person seems to live by or aspire to. Write each principle:
- In first person ("I…")
- As a short, memorable title (5–8 words)
- Followed by 1–2 sentences of explanation that connect to the actual highlights, using their own ideas back to them

The principles should feel like a natural summary of this person's worldview as revealed by what they found meaningful — not generic advice.

Return ONLY valid JSON, no markdown:
{
  "principles": [
    {
      "title": "I design systems, not willpower",
      "body": "My environment and defaults do most of the work. When I catch myself trying to force change through motivation alone, I stop and redesign the system instead."
    }
  ]
}`

  try {
    const msg = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    })
    const raw = msg.content[0].text
    const clean = raw.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '').trim()
    res.json(JSON.parse(clean))
  } catch (err) {
    console.error('Distill error:', err)
    res.status(500).json({ error: 'Failed to distill highlights' })
  }
})

export default router
