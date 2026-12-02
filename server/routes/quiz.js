import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = express.Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

router.post('/', async (req, res) => {
  const { moduleTitle, keyWisdom, quickSummary, detailedBreakdown } = req.body
  if (!moduleTitle) return res.status(400).json({ error: 'Module title required' })

  const prompt = `You are a learning coach creating a quick retention quiz.

Module: "${moduleTitle}"
Key Wisdom: "${keyWisdom || ''}"
Summary: "${quickSummary || ''}"
Content: "${(detailedBreakdown || '').slice(0, 600)}"

Generate exactly 3 multiple-choice questions that test genuine understanding (not trivia).
Each question must have 4 options (a, b, c, d) with exactly one correct answer.
Questions should build in difficulty: comprehension → application → synthesis.

Return ONLY valid JSON, no markdown:
{
  "questions": [
    {
      "question": "string",
      "options": { "a": "string", "b": "string", "c": "string", "d": "string" },
      "correct": "a",
      "explanation": "one sentence explaining why this is correct"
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
    console.error('Quiz generation error:', err)
    res.status(500).json({ error: 'Failed to generate quiz' })
  }
})

export default router
