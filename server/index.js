import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { existsSync } from 'fs'
import booksRouter from './routes/books.js'
import lessonsRouter from './routes/lessons.js'
import quizRouter from './routes/quiz.js'
import distillRouter from './routes/distill.js'
import recommendationsRouter from './routes/recommendations.js'
import ratingHandler from './routes/rating.js'

dotenv.config()

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/books', booksRouter)
app.use('/api/lesson-plan', lessonsRouter)
app.use('/api/quiz', quizRouter)
app.use('/api/distill', distillRouter)
app.use('/api/recommendations', recommendationsRouter)
app.get('/api/rating', ratingHandler)

// Serve built frontend in production
const distPath = join(__dirname, '../client/dist')
if (existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('*', (req, res) => res.sendFile(join(distPath, 'index.html')))
}

app.listen(PORT, () => {
  console.log(`Lesson Leafs server running on port ${PORT}`)
})
