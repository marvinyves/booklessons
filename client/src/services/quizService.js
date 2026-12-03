import { API_BASE } from './api.js'

export async function generateQuiz(module) {
  const res = await fetch(`${API_BASE}/api/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      moduleTitle: module.title,
      keyWisdom: module.keyWisdom,
      quickSummary: module.quickSummary,
      detailedBreakdown: module.detailedBreakdown,
    }),
  })
  if (!res.ok) throw new Error('Quiz generation failed')
  const data = await res.json()
  return data.questions
}
