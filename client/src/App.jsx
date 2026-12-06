import { useState, useEffect, useCallback } from 'react'
import { useLessonStore } from './hooks/useLessonStore'
import { useSearchHistory } from './hooks/useSearchHistory'
import { useDarkMode } from './hooks/useDarkMode'
import { searchBooks } from './services/booksService'
import { generateLessonPlan } from './services/lessonService'
import { requestNotificationPermission, scheduleModuleReminders, scheduleDailyDigest, cancelDailyDigest, scheduleStreakAtRisk, cancelStreakAtRisk } from './services/notifications'
import NotesSearch from './components/NotesSearch'
import KindleImport from './components/KindleImport'
import SearchBar from './components/SearchBar'
import BookResults from './components/BookResults'
import LessonPlan from './components/LessonPlan'
import SavedLibrary from './components/SavedLibrary'
import LibraryView from './components/LibraryView'
import AuthorTicker from './components/AuthorTicker'
import RecommendationsShelf from './components/RecommendationsShelf'
import GeneratingOverlay from './components/GeneratingOverlay'
import LearningScience from './components/LearningScience'
import Onboarding from './components/Onboarding'
import StatsView from './components/StatsView'
import DistillView from './components/DistillView'
import StreakBadge from './components/StreakBadge'
import StarterShelf from './components/StarterShelf'
import { loadStarterPlan } from './data/starterShelf/loaders.js'
import SettingsPanel from './components/SettingsPanel'
import { CLEAR_THINKING_PREVIEW } from './devPreviewData'

const TEXT_SIZES = [13, 14, 15, 16, 18]
const TEXT_SIZE_KEY = 'll_text_size'
const NOTIF_PREFS_KEY = 'll_notif_prefs'
const defaultNotifPrefs = { digest: true, digestHour: 9, streakAtRisk: true, srs: true }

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

// ── Icons ────────────────────────────────────
const LogoIcon = () => (
  <svg viewBox="0 0 28 34" fill="none" stroke="var(--accent)" strokeLinecap="round" strokeLinejoin="round" width="17" height="21">
    <rect x="1" y="6" width="22" height="27" rx="2.5" strokeWidth="2"/>
    <line x1="6" y1="6" x2="6" y2="33" strokeWidth="1.5"/>
    <path d="M16 6 C16 6 16 -3 25 -3 C25 -3 25 6 16 6 Z" strokeWidth="2" strokeLinejoin="round"/>
    <line x1="16" y1="6" x2="23" y2="0" strokeWidth="1.3"/>
  </svg>
)
const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
)
const LibraryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)
const StatsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <path d="M18 20V10M12 20V4M6 20v-6" />
  </svg>
)

export default function App() {
  const store = useLessonStore()
  const { history: searchHistory, addSearch, removeSearch } = useSearchHistory()
  const [dark, setDark] = useDarkMode()

  const [textSize, setTextSize] = useState(() => {
    const saved = parseInt(localStorage.getItem(TEXT_SIZE_KEY))
    return TEXT_SIZES.includes(saved) ? saved : 18
  })
  const handleTextSizeChange = useCallback((size) => {
    localStorage.setItem(TEXT_SIZE_KEY, size)
    setTextSize(size)
  }, [])

  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTIF_PREFS_KEY))
      return { ...defaultNotifPrefs, ...saved }
    } catch { return defaultNotifPrefs }
  })
  const handlePrefsChange = useCallback((update) => {
    setNotifPrefs(prev => {
      const next = { ...prev, ...update }
      localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const [view, setView] = useState('home')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)
  const [generatingId, setGeneratingId] = useState(null)
  const [openingStarterId, setOpeningStarterId] = useState(null)
  const [generationError, setGenerationError] = useState(null)
  const [loadingMoreId, setLoadingMoreId] = useState(null)
  const [loadMoreError, setLoadMoreError] = useState(null)
  const [activeBookId, setActiveBookId] = useState(null)
  const [searchSheetOpen, setSearchSheetOpen] = useState(false)
  const [searchSheetTab, setSearchSheetTab] = useState('books') // 'books' | 'notes'
  const [kindleImportOpen, setKindleImportOpen] = useState(false)
  const [removePending, setRemovePending] = useState(null)

  function handleRemoveBook(bookId) {
    const book = store.savedBooks.find((b) => b.id === bookId)
    if (!book) return

    if (removePending) {
      clearTimeout(removePending.timerId)
      if (!removePending.isStarter) store.removeBook(removePending.book.id)
      setRemovePending(null)
    }

    const isStarter = book.id.startsWith('starter-')
    if (isStarter) {
      store.clearBookProgress(bookId)
      const timerId = setTimeout(() => setRemovePending(null), 6000)
      setRemovePending({ book, timerId, isStarter: true })
    } else {
      const timerId = setTimeout(() => {
        store.removeBook(bookId)
        setRemovePending(null)
      }, 6000)
      setRemovePending({ book, timerId, isStarter: false })
    }
  }

  function handleUndoRemove() {
    if (!removePending) return
    clearTimeout(removePending.timerId)
    store.restoreBook(removePending.book)
    setRemovePending(null)
  }

  const visibleBooks = removePending && !removePending.isStarter
    ? store.savedBooks.filter((b) => b.id !== removePending.book.id)
    : store.savedBooks

  function handleSearchSheetSearch(query) {
    setSearchSheetOpen(false)
    handleSearch(query)
  }

  function handleSearchSheetBuildPlan(book) {
    setSearchSheetOpen(false)
    handleBuildPlan(book)
  }

  async function handleSearch(query) {
    if (isOffline) {
      setSearchError('No internet connection. Connect to search for books.')
      setView('results')
      return
    }
    addSearch(query)
    setSearching(true)
    setSearchError(null)
    setSearchResults([])
    setView('results')
    try {
      const results = await searchBooks(query)
      setSearchResults(results)
    } catch (err) {
      setSearchError(navigator.onLine ? 'Search failed. Make sure the server is running.' : 'No internet connection.')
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
      setGenerationError(
        !navigator.onLine ? 'No internet connection. Connect to generate a lesson plan.' : (err.message || 'Something went wrong')
      )
    } finally {
      setGeneratingId(null)
    }
  }

  // Starter Shelf books ship with their lesson plan inside the app, so they open
  // instantly and offline. If a plan file is missing, fall back to generating it.
  async function handleOpenStarterBook(starter) {
    const existing = store.getBook(starter.id)
    if (existing?.lessonPlan) {
      handleResume(existing)
      return
    }
    setOpeningStarterId(starter.id)
    try {
      const planModules = await loadStarterPlan(starter.slug)
      if (!planModules) {
        handleBuildPlan({ id: starter.id, title: starter.title, author: starter.author, summary: starter.summary })
        return
      }
      store.addBook({ id: starter.id, title: starter.title, author: starter.author, summary: starter.summary, cover: starter.cover, starter: true })
      store.saveLessonPlan(starter.id, planModules.map((m) => ({
        ...m,
        id: crypto.randomUUID(),
        status: 'not_started',
        completedAt: null,
      })))
      setActiveBookId(starter.id)
      setGenerationError(null)
      setLoadMoreError(null)
      setView('lesson')
    } finally {
      setOpeningStarterId(null)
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

  // Request notification permission once on mount (no-op on web)
  useEffect(() => { requestNotificationPermission() }, [])

  // Reschedule daily digest whenever books, streak, or digest prefs change
  useEffect(() => {
    if (notifPrefs.digest) {
      scheduleDailyDigest(store.savedBooks, store.streak, notifPrefs.digestHour)
    } else {
      cancelDailyDigest()
    }
  }, [store.savedBooks, store.streak, notifPrefs.digest, notifPrefs.digestHour])

  // Arm tonight's streak-at-risk push on mount + whenever streak/pref changes
  useEffect(() => {
    if (notifPrefs.streakAtRisk) {
      scheduleStreakAtRisk(store.streak)
    } else {
      cancelStreakAtRisk()
    }
  }, [store.streak, notifPrefs.streakAtRisk])

  // Re-arm when app comes back to foreground (user may have been away all day)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && notifPrefs.streakAtRisk) {
        scheduleStreakAtRisk(store.streak)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [store.streak, notifPrefs.streakAtRisk])

  // Offline detection
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const goOnline = () => setIsOffline(false)
    const goOffline = () => setIsOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => { window.removeEventListener('online', goOnline); window.removeEventListener('offline', goOffline) }
  }, [])

  function handleKindleImport(bookId, highlights, notes) {
    const book = store.getBook(bookId)
    if (!book?.lessonPlan) return
    // Add a dedicated "Kindle Highlights" module if it doesn't exist yet
    const existingKindle = book.lessonPlan.modules.find(m => m.id === `kindle-${bookId}`)
    if (!existingKindle) {
      store.appendModules(bookId, [{
        id: `kindle-${bookId}`,
        number: (book.lessonPlan.modules.length + 1),
        title: 'Kindle Highlights',
        summary: 'Highlights imported from your Kindle device.',
        keyIdeas: [],
        activities: [],
        status: 'learning',
        highlights: highlights,
        notes: notes.join('\n\n'),
      }])
    } else {
      const merged = [...new Set([...existingKindle.highlights || [], ...highlights])]
      store.updateModuleHighlights(bookId, existingKindle.id, merged)
    }
  }

  async function handleModuleStatusChange(bookId, moduleId, status) {
    store.updateModuleStatus(bookId, moduleId, status)
    if (status === 'applied' || status === 'practiced') {
      cancelStreakAtRisk()
    }
    if (status === 'applied' && notifPrefs.srs) {
      const book = store.getBook(bookId)
      const module = book?.lessonPlan?.modules?.find(m => m.id === moduleId)
      if (book && module) {
        await scheduleModuleReminders(`${bookId}-${moduleId}`, book.title, module.title)
      }
    }
  }

  const activeBook = store.getBook(activeBookId)

  const generatingBook = generatingId ? store.getBook(generatingId) : null
  const dueModules = getDueModules(store.savedBooks)

  const activeTab = searchSheetOpen ? 'search'
    : view === 'library' ? 'library'
    : view === 'stats' ? 'stats'
    : 'home'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      {isOffline && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          background: 'oklch(38% 0.08 55)',
          color: 'oklch(96% 0.01 75)',
          fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
          padding: '8px 16px', textAlign: 'center',
          letterSpacing: '0.01em',
        }}>
          You're offline — your saved books are still available
        </div>
      )}
      {generatingBook && <GeneratingOverlay book={generatingBook} />}

      {/* Search bottom sheet */}
      {kindleImportOpen && (
        <KindleImport
          savedBooks={store.savedBooks}
          onImport={handleKindleImport}
          onClose={() => setKindleImportOpen(false)}
        />
      )}

      {searchSheetOpen && (
        <>
          <div className="search-sheet-backdrop" onClick={() => setSearchSheetOpen(false)} />
          <div className="search-sheet">
            <div className="search-sheet-handle" />
            {/* Tab switcher */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: 'var(--cream-3)', borderRadius: 8, padding: 3 }}>
              {['books', 'notes'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setSearchSheetTab(tab)}
                  style={{
                    flex: 1, fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
                    background: searchSheetTab === tab ? 'var(--cream)' : 'transparent',
                    color: searchSheetTab === tab ? 'var(--ink)' : 'var(--ink-4)',
                    border: 'none', cursor: 'pointer', padding: '7px 0', borderRadius: 6,
                    boxShadow: searchSheetTab === tab ? '0 1px 4px oklch(18% 0.015 65 / 0.08)' : 'none',
                    transition: 'all 0.15s', textTransform: 'capitalize',
                  }}
                >
                  {tab === 'books' ? '📚 Books' : '✦ My Notes'}
                </button>
              ))}
            </div>
            {searchSheetTab === 'books' ? (
              <SearchBar
                onSearch={handleSearchSheetSearch}
                onBuildPlan={handleSearchSheetBuildPlan}
                generatingId={generatingId}
                loading={searching}
                autoFocus
                searchHistory={searchHistory}
                onRemoveHistory={removeSearch}
              />
            ) : (
              <NotesSearch
                savedBooks={store.savedBooks}
                onResume={(book) => { setSearchSheetOpen(false); handleResume(book) }}
              />
            )}
          </div>
        </>
      )}

      <header className={`app-header${isOffline ? ' offline-header-offset' : ''}`} style={{
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10,
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{ maxWidth: 'var(--page-max)', margin: '0 auto', padding: '0 var(--page-padding)', height: 'var(--header-h)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => { setView('home'); setSearchSheetOpen(false) }} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 500,
            color: 'var(--ink)', background: 'none', border: 'none', cursor: 'pointer',
            letterSpacing: '-0.01em', padding: 0,
          }}>
            <LogoIcon />
            Lesson Leaf
          </button>
          <div className="header-nav">
            {view !== 'home' && (
              <button onClick={() => setView('home')} className="header-nav-link" style={{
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
              <button onClick={() => setView('stats')} className="header-nav-link" style={{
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
              <button onClick={() => setView('principles')} className="header-nav-link" style={{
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
              <button onClick={() => setView('library')} className="header-nav-link" style={{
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
            {store.streak > 0 && <StreakBadge streak={store.streak} />}
            <SettingsPanel
              dark={dark}
              onToggleDark={() => setDark(d => !d)}
              textSize={textSize}
              onTextSizeChange={handleTextSizeChange}
              notifPrefs={notifPrefs}
              onPrefsChange={handlePrefsChange}
            />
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
            <div className="desktop-search-only">
              <SearchBar onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} searchHistory={searchHistory} onRemoveHistory={removeSearch} />
            </div>
            <AuthorTicker />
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
            {store.savedBooks.length > 0 && (
              <RecommendationsShelf
                savedBooks={store.savedBooks}
                onBuildPlan={handleBuildPlan}
              />
            )}
            <SavedLibrary
              savedBooks={store.savedBooks}
              onResume={handleResume}
              onViewLibrary={() => setView('library')}
            />
            <StarterShelf
              savedBooks={store.savedBooks}
              onOpenBook={handleOpenStarterBook}
              openingId={openingStarterId}
            />
          </>
        )}

        {view === 'results' && (
          <>
            <div style={{ marginBottom: 32 }}>
              <SearchBar onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} searchHistory={searchHistory} onRemoveHistory={removeSearch} />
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
            appliedStreak={store.appliedStreak}
            totalModulesDone={store.totalModulesDone}
          />
        )}

        {view === 'library' && (
          <LibraryView
            savedBooks={visibleBooks}
            onResume={handleResume}
            onRemove={handleRemoveBook}
            onKindleImport={() => setKindleImportOpen(true)}
          />
        )}

        {view === 'lesson' && activeBook && (
          <LessonPlan
            book={activeBook}
            textSize={textSize}
            onStatusChange={(bookId, moduleId, status) => handleModuleStatusChange(bookId, moduleId, status)}
            onNotesChange={store.updateModuleNotes}
            onHighlightsChange={store.updateModuleHighlights}
            onBack={() => setView(searchResults.length > 0 ? 'results' : 'home')}
            onRemove={(bookId) => { handleRemoveBook(bookId); setView('library') }}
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

      {/* Undo remove toast */}
      {removePending && (
        <div style={{
          position: 'fixed', bottom: 72, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--ink)', color: 'var(--cream)',
          fontFamily: 'var(--font-sans)', fontSize: 13,
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 16px', borderRadius: 10,
          boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
          zIndex: 1000, whiteSpace: 'nowrap',
          animation: 'fadeInUp 0.2s ease',
        }}>
          <span>
            {removePending.isStarter
              ? `Progress cleared for "${removePending.book.title}"`
              : `"${removePending.book.title}" removed`}
          </span>
          <button
            onClick={handleUndoRemove}
            style={{
              fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600,
              color: 'var(--accent-light)', background: 'none', border: 'none',
              cursor: 'pointer', padding: 0,
            }}
          >
            Undo
          </button>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="bottom-nav">
        {[
          { id: 'home',    label: 'Home',    Icon: HomeIcon },
          { id: 'search',  label: 'Search',  Icon: SearchIcon },
          { id: 'library', label: 'Library', Icon: LibraryIcon },
          { id: 'stats',   label: 'Stats',   Icon: StatsIcon },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`bottom-nav-tab${activeTab === id ? ' active' : ''}`}
            onClick={() => {
              if (id === 'search') {
                setSearchSheetOpen(s => !s)
              } else {
                setSearchSheetOpen(false)
                setView(id)
              }
            }}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
