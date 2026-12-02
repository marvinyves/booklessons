import { useState } from 'react'
import { useLessonStore } from './hooks/useLessonStore'
import { useDarkMode } from './hooks/useDarkMode'
import { searchBooks } from './services/booksService'
import { generateLessonPlan } from './services/lessonService'
import SearchBar from './components/SearchBar'
import BookResults from './components/BookResults'
import LessonPlan from './components/LessonPlan'
import SavedLibrary from './components/SavedLibrary'
import LibraryView from './components/LibraryView'
import AuthorTicker from './components/AuthorTicker'
import GeneratingOverlay from './components/GeneratingOverlay'
import LearningScience from './components/LearningScience'
import Onboarding from './components/Onboarding'
import StatsView from './components/StatsView'
import DistillView from './components/DistillView'
import { CLEAR_THINKING_PREVIEW } from './devPreviewData'

function getDueModules(savedBooks) {
  const now = Date.now()
  const ONE_DAY = 86400000
  const due = []
  for (const book of savedBooks) {
    if (!book.lessonPlan) continue
    for (const m of book.lessonPlan.modules) {
      if (m.status !== 'applied' || !m.completedAt) continue
      const daysSince = (now - new Date(m.completedAt)) / ONE_DAY
      if (daysSince >= 1 && daysSince < 30) {
        due.push({ book, module: m, daysSince: Math.floor(daysSince) })
      }
    }
  }
  return due.sort((a, b) => b.daysSince - a.daysSince).slice(0, 3)
}

export default function App() {
  const store = useLessonStore()
  const [dark, setDark] = useDarkMode()

  const [view, setView] = useState('home')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)
  const [generatingId, setGeneratingId] = useState(null)
  const [generationError, setGenerationError] = useState(null)
  const [loadingMoreId, setLoadingMoreId] = useState(null)
  const [loadMoreError, setLoadMoreError] = useState(null)
  const [activeBookId, setActiveBookId] = useState(null)

  async function handleSearch(query) {
    setSearching(true)
    setSearchError(null)
    setSearchResults([])
    setView('results')
    try {
      const results = await searchBooks(query)
      setSearchResults(results)
    } catch (err) {
      setSearchError('Search failed. Make sure the server is running.')
    } finally {
      setSearching(false)
    }
  }

  async function handleBuildPlan(book) {
    // Check BEFORE adding — uses current state, not stale post-addBook state
    const existing = store.getBook(book.id)
    if (existing?.lessonPlan) {
      setActiveBookId(book.id)
      setView('lesson')
      return
    }

    store.addBook(book)
    setActiveBookId(book.id)
    setView('lesson')
    setGeneratingId(book.id)
    setGenerationError(null)

    try {
      const modules = await generateLessonPlan(book, 0)
      store.saveLessonPlan(book.id, modules)
    } catch (err) {
      console.error('Lesson generation failed:', err)
      setGenerationError(err.message || 'Something went wrong')
    } finally {
      setGeneratingId(null)
    }
  }

  async function handleLoadMore(book) {
    const offset = book.lessonPlan?.modules?.length ?? 0
    setLoadingMoreId(book.id)
    setLoadMoreError(null)
    try {
      const modules = await generateLessonPlan(book, offset)
      store.appendModules(book.id, modules)
    } catch (err) {
      console.error('Load more failed:', err)
      setLoadMoreError(err.message || 'Failed to load next lessons')
    } finally {
      setLoadingMoreId(null)
    }
  }

  function handlePreview() {
    store.addBook(CLEAR_THINKING_PREVIEW)
    store.saveLessonPlan(CLEAR_THINKING_PREVIEW.id, CLEAR_THINKING_PREVIEW.lessonPlan.modules)
    setActiveBookId(CLEAR_THINKING_PREVIEW.id)
    setView('lesson')
  }

  function handleResume(book) {
    store.setLastAccessed(book.id)
    setActiveBookId(book.id)
    setGenerationError(null)
    setLoadMoreError(null)
    setView('lesson')
  }

  const activeBook = store.getBook(activeBookId)

  const generatingBook = generatingId ? store.getBook(generatingId) : null
  const dueModules = getDueModules(store.savedBooks)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      {generatingBook && <GeneratingOverlay book={generatingBook} />}
      <header style={{
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10,
        background: 'oklch(97.5% 0.006 75 / 0.96)',
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{ maxWidth: 'var(--page-max)', margin: '0 auto', padding: '0 var(--page-padding)', height: 'var(--header-h)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => setView('home')} style={{
            fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 500,
            color: 'var(--ink)', background: 'none', border: 'none', cursor: 'pointer',
            letterSpacing: '-0.01em', padding: 0,
          }}>
            Lesson Leafs
          </button>
          <div className="header-nav">
            {view !== 'home' && (
              <button onClick={() => setView('home')} style={{
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.target.style.color = 'var(--ink)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-3)'}
              >
                ← Home
              </button>
            )}
            {store.savedBooks.length > 0 && view !== 'stats' && (
              <button onClick={() => setView('stats')} style={{
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.target.style.color = 'var(--ink)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-3)'}
              >
                Stats
              </button>
            )}
            {store.savedBooks.length > 0 && view !== 'principles' && store.savedBooks.some(b => b.lessonPlan?.modules?.some(m => m.highlights?.length > 0)) && (
              <button onClick={() => setView('principles')} style={{
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.target.style.color = 'var(--ink)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-3)'}
              >
                Principles
              </button>
            )}
            {store.savedBooks.length > 0 && view !== 'library' && (
              <button onClick={() => setView('library')} style={{
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.target.style.color = 'var(--ink)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-3)'}
              >
                Library
              </button>
            )}
            {store.streak > 0 && (
              <span title={`${store.streak}-day streak`} style={{
                fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-3)',
                display: 'flex', alignItems: 'center', gap: 3,
              }}>
                🔥 {store.streak}
              </span>
            )}
            <button
              onClick={() => setDark(d => !d)}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                fontSize: 16, lineHeight: 1, color: 'var(--ink-3)',
                transition: 'color 0.15s',
              }}
            >
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 'var(--page-max)', margin: '0 auto', padding: 'var(--section-gap) var(--page-padding) 64px' }}>
        {view === 'home' && (
          <>
            <div style={{ marginBottom: 'var(--section-gap)' }}>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--hero-size)', fontWeight: 300, color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 'var(--hero-leading)', marginBottom: 12 }}>
                Every book you read<br />deserves a proper lesson.
              </h1>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-3)', maxWidth: '46ch', lineHeight: 1.6, marginBottom: 16 }}>
                Search for any non-fiction book and get a structured, science-backed lesson plan — built around how you actually retain things.
              </p>
              {store.savedBooks.length === 0 ? <Onboarding /> : <LearningScience />}
            </div>
            <SearchBar onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} />
            {store.savedBooks.length > 0 && <AuthorTicker />}
            {dueModules.length > 0 && (
              <div style={{ marginTop: 48 }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 16 }}>
                  Review time 🧠
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {dueModules.map(({ book, module, daysSince }) => (
                    <button
                      key={module.id}
                      onClick={() => handleResume(book)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '12px 0', borderBottom: '1px solid var(--border)',
                        background: 'none', border: 'none', borderBottom: '1px solid var(--border)',
                        cursor: 'pointer', textAlign: 'left', width: '100%',
                        transition: 'opacity 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                      <div>
                        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 14, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 2 }}>
                          {module.title}
                        </p>
                        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>
                          {book.title} · mastered {daysSince}d ago
                        </p>
                      </div>
                      <span style={{
                        fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600,
                        color: 'var(--applied)', background: 'oklch(93% 0.05 168)',
                        padding: '3px 10px', borderRadius: 99, flexShrink: 0, marginLeft: 16,
                      }}>
                        Review
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <SavedLibrary
              savedBooks={store.savedBooks}
              onResume={handleResume}
              onViewLibrary={() => setView('library')}
            />
          </>
        )}

        {view === 'results' && (
          <>
            <div style={{ marginBottom: 32 }}>
              <SearchBar onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} />
            </div>
            <BookResults
              books={searchResults}
              loading={searching}
              error={searchError}
              onBuildPlan={handleBuildPlan}
              generatingId={generatingId}
              savedBooks={store.savedBooks}
              onBack={() => setView('home')}
            />
          </>
        )}

        {view === 'principles' && (
          <DistillView savedBooks={store.savedBooks} />
        )}

        {view === 'stats' && (
          <StatsView
            savedBooks={store.savedBooks}
            streak={store.streak}
            totalModulesDone={store.totalModulesDone}
          />
        )}

        {view === 'library' && (
          <LibraryView
            savedBooks={store.savedBooks}
            onResume={handleResume}
            onRemove={store.removeBook}
          />
        )}

        {view === 'lesson' && activeBook && (
          <LessonPlan
            book={activeBook}
            onStatusChange={store.updateModuleStatus}
            onNotesChange={store.updateModuleNotes}
            onHighlightsChange={store.updateModuleHighlights}
            onBack={() => setView(searchResults.length > 0 ? 'results' : 'home')}
            isGenerating={generatingId === activeBook.id}
            generationError={generatingId === null ? generationError : null}
            onRetry={() => handleBuildPlan(activeBook)}
            onLoadMore={() => handleLoadMore(activeBook)}
            loadingMore={loadingMoreId === activeBook.id}
            loadMoreError={loadMoreError}
            onRetryLoadMore={() => handleLoadMore(activeBook)}
          />
        )}
      </main>
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '20px var(--page-padding)',
        display: 'flex', justifyContent: 'center',
      }}>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 12.5,
          color: 'var(--ink-4)', display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{ fontSize: 15 }}>🦜</span>
          Made by Marvin
        </p>
      </footer>
    </div>
  )
}
