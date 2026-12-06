// Generates the pre-loaded lesson plans for the Starter Shelf.
//
// Uses the same system prompt and request shape as server/services/claudeService.js,
// so shelf plans match what the app produces on demand.
//
// Usage (from the repo root):
//   ANTHROPIC_API_KEY=<key> node scripts/generate-starter-shelf.mjs
//   ANTHROPIC_API_KEY=<key> node scripts/generate-starter-shelf.mjs atomic-habits
//   ANTHROPIC_API_KEY=<key> node scripts/generate-starter-shelf.mjs --force
//
// Resume a partial run:
//   ANTHROPIC_API_KEY=<key> PARTIAL_DIR=scripts/.generation-progress CONCURRENCY=2 node scripts/generate-starter-shelf.mjs
//
// Env: ANTHROPIC_API_KEY (preferred) or EDGESWARM_API_KEY (fallback),
//      BASE_URL (override endpoint), MODEL, CONCURRENCY (default 3), PARTIAL_DIR

import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { STARTER_BOOKS } from '../client/src/data/starterShelf/books.js'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const OUT_DIR = path.join(ROOT, 'client/src/data/starterShelf/plans')

// Prefer Anthropic API; fall back to EdgeSwarm compat proxy if that key is set.
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY
const EDGESWARM_KEY = process.env.EDGESWARM_API_KEY
const API_KEY = ANTHROPIC_KEY || EDGESWARM_KEY
const BASE_URL = (process.env.BASE_URL || (ANTHROPIC_KEY ? 'https://api.anthropic.com' : 'https://api.edgeswarm.io/compat/anthropic')).replace(/\/$/, '')
const MODEL = process.env.MODEL || process.env.SWARM_MODEL || (ANTHROPIC_KEY ? 'claude-haiku-4-5' : 'edgeswarm-auto')
const CONCURRENCY = Number(process.env.CONCURRENCY || 3)
// Finished chunks are saved here so a failed run resumes instead of starting over.
const PARTIAL_DIR = process.env.PARTIAL_DIR || path.join(os.tmpdir(), 'starter-shelf-partial')
const MAX_ATTEMPTS = 5
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const REQUIRED_FIELDS = [
  'number', 'title', 'quickSummary', 'focusedLearningBlock', 'detailedBreakdown',
  'dailyReflection', 'diffuseThinkingPrompt', 'deliberatePracticeTask', 'keyWisdom',
]

// Read the prompt straight from the server so the two never drift apart.
async function loadSystemPrompt() {
  const src = await fs.readFile(path.join(ROOT, 'server/services/claudeService.js'), 'utf8')
  const start = src.indexOf('const SYSTEM_PROMPT = `')
  if (start === -1) throw new Error('Could not find SYSTEM_PROMPT in claudeService.js')
  const from = start + 'const SYSTEM_PROMPT = `'.length
  const end = src.indexOf('`', from)
  return src.slice(from, end)
}

function validate(parsed) {
  const mods = parsed?.modules
  if (!Array.isArray(mods)) throw new Error('No modules array')
  if (mods.length < 12 || mods.length > 13) throw new Error(`Expected 12-13 modules, got ${mods.length}`)
  mods.forEach((m, i) => {
    for (const f of REQUIRED_FIELDS) {
      if (m[f] === undefined || m[f] === null || m[f] === '') throw new Error(`Module ${i + 1} missing "${f}"`)
    }
  })
}

function parseJson(text) {
  const clean = text.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '').trim()
  return JSON.parse(clean)
}

// The AI service rejects very large single responses, and the live app asks for
// 3 modules per request, so a plan is built the same way: 4 requests of 3 modules.
const CHUNK_SIZE = 3
const CHUNKS = 4
const MAX_TOKENS = Number(process.env.MAX_TOKENS || 4000)

async function callModel(systemPrompt, book, start, end, earlierTitles) {
  const count = end - start + 1
  const earlier = earlierTitles.length
    ? `\nModules already written (cover different ground, do not repeat these themes):\n${earlierTitles.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n`
    : ''
  const userMessage = `Generate ${count} modules of a lesson plan for this book. Write modules ${start} through ${end} only (numbered ${start}-${end}):

Title: ${book.title}
Author: ${book.author || 'Unknown'}
Summary: ${book.summary || 'No summary available'}
${earlier}
Return only the JSON object with a "modules" array containing exactly ${count} modules numbered ${start}-${end}.`

  const res = await fetch(`${BASE_URL}/v1/messages`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'anthropic-version': '2023-06-01',
      'x-api-key': API_KEY,
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`)
  const data = await res.json()
  if (data.stop_reason === 'max_tokens') throw new Error('Response cut off at max_tokens')
  return data.content?.map((c) => c.text || '').join('') || ''
}

async function generateChunk(systemPrompt, book, start, end, earlierTitles) {
  let lastErr
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const text = await callModel(systemPrompt, book, start, end, earlierTitles)
      const parsed = parseJson(text)
      const mods = parsed?.modules
      const want = end - start + 1
      if (!Array.isArray(mods) || mods.length !== want) throw new Error(`Expected ${want} modules, got ${mods?.length}`)
      mods.forEach((m, i) => {
        for (const f of REQUIRED_FIELDS) {
          if (m[f] === undefined || m[f] === null || m[f] === '') throw new Error(`Module ${start + i} missing "${f}"`)
        }
      })
      return mods
    } catch (err) {
      lastErr = err
      console.warn(`  ${book.slug} modules ${start}-${end}: attempt ${attempt}/${MAX_ATTEMPTS} failed: ${err.message.slice(0, 160)}`)
      await sleep(attempt * 4000)
    }
  }
  throw lastErr
}

async function generateOne(systemPrompt, book) {
  const all = []
  for (let c = 0; c < CHUNKS; c++) {
    const start = c * CHUNK_SIZE + 1
    const end = start + CHUNK_SIZE - 1
    const partialFile = path.join(PARTIAL_DIR, `${book.slug}.${start}-${end}.json`)
    let mods
    try {
      mods = JSON.parse(await fs.readFile(partialFile, 'utf8'))
    } catch {
      mods = await generateChunk(systemPrompt, book, start, end, all.map((m) => m.title))
      await fs.writeFile(partialFile, JSON.stringify(mods))
    }
    mods.forEach((m, i) => all.push({ ...m, number: start + i, status: 'not_started' }))
  }
  validate({ modules: all })
  const plan = {
    bookId: book.id,
    slug: book.slug,
    title: book.title,
    author: book.author,
    generatedAt: new Date().toISOString(),
    modules: all,
  }
  await fs.writeFile(path.join(OUT_DIR, `${book.slug}.json`), JSON.stringify(plan, null, 1) + '\n')
  return all.length
}

async function exists(file) {
  try { await fs.access(file); return true } catch { return false }
}

async function main() {
  if (!API_KEY) {
    console.error('Set ANTHROPIC_API_KEY (or EDGESWARM_API_KEY) before running this script.')
    process.exit(1)
  }
  const args = process.argv.slice(2)
  const force = args.includes('--force')
  const slugs = args.filter((a) => !a.startsWith('--'))

  await fs.mkdir(OUT_DIR, { recursive: true })
  await fs.mkdir(PARTIAL_DIR, { recursive: true })
  const systemPrompt = await loadSystemPrompt()

  let queue = STARTER_BOOKS
  if (slugs.length) {
    queue = STARTER_BOOKS.filter((b) => slugs.includes(b.slug))
    const unknown = slugs.filter((s) => !STARTER_BOOKS.some((b) => b.slug === s))
    if (unknown.length) console.warn(`Unknown slugs ignored: ${unknown.join(', ')}`)
  } else if (!force) {
    const todo = []
    for (const b of STARTER_BOOKS) if (!(await exists(path.join(OUT_DIR, `${b.slug}.json`)))) todo.push(b)
    queue = todo
  }

  console.log(`Generating ${queue.length} plan(s), ${CONCURRENCY} at a time.`)
  const failures = []
  let done = 0
  const pending = [...queue]

  async function worker() {
    while (pending.length) {
      const book = pending.shift()
      const t0 = Date.now()
      try {
        const n = await generateOne(systemPrompt, book)
        done++
        console.log(`[${done}/${queue.length}] ${book.title}: ${n} modules in ${((Date.now() - t0) / 1000).toFixed(0)}s`)
      } catch (err) {
        failures.push(book.slug)
        console.error(`FAILED ${book.slug}: ${err.message}`)
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  console.log(failures.length ? `Done with ${failures.length} failure(s): ${failures.join(', ')}` : 'Done, no failures.')
  if (failures.length) process.exit(2)
}

main()
