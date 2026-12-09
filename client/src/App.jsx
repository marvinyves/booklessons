import { useState, useEffect, useCallback } from 'react'
import { useLessonStore, findSavedBook } from './hooks/useLessonStore'
import { useSearchHistory } from './hooks/useSearchHistory'
import { useDarkMode } from './hooks/useDarkMode'
import { searchBooks, aiSearchBooks } from './services/booksService'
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
import MiniPlayer from './components/MiniPlayer'
import BookDetailView from './components/BookDetailView'
import DailyInsightCard from './components/DailyInsightCard'
import { TTSProvider } from './contexts/TTSContext'
import { CLEAR_THINKING_PREVIEW } from './devPreviewData'
import { getCuratedByTopic } from './data/curatedBooks'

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
const FlatFlameIcon = () => (
  <svg viewBox="0 0 100 120" width="34" height="41" xmlns="http://www.w3.org/2000/svg">
    <path fill="#C0391A" d="M50,8 C66,18 82,38 78,60 C76,76 66,90 54,97 C57,87 57,75 50,67 C43,75 43,87 46,97 C34,90 24,76 22,60 C18,36 30,18 50,8 Z"/>
    <path fill="#FFC200" d="M50,65 C58,74 62,84 58,92 C55,98 52.5,101 50,101 C47.5,101 45,98 42,92 C38,84 42,74 50,65 Z"/>
  </svg>
)
const FlatBrainIcon = () => (
  <svg viewBox="0 0 44 38" width="22" height="19" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="14" cy="18" rx="12" ry="14" fill="#F4A0A0"/>
    <ellipse cx="30" cy="18" rx="12" ry="14" fill="#F4A0A0"/>
    <rect x="18" y="10" width="8" height="16" rx="2" fill="#F4A0A0"/>
    <rect x="19" y="30" width="6" height="7" rx="3" fill="#F4A0A0"/>
    <path d="M8 12 Q12 9 16 12" fill="none" stroke="#D06060" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M6 19 Q10 23 14 20" fill="none" stroke="#D06060" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M9 25 Q13 22 16 25" fill="none" stroke="#D06060" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M28 12 Q32 9 36 12" fill="none" stroke="#D06060" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M30 20 Q34 23 38 19" fill="none" stroke="#D06060" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M28 26 Q32 23 36 26" fill="none" stroke="#D06060" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
)

function CuratedCard({ book, onBuildPlan, onViewDetail, savedBooks }) {
  const fallback = book.coverFallback || `https://ui-avatars.com/api/?name=${encodeURIComponent(book.title)}&background=d4e8e3&color=1a4a40&size=200&font-size=0.28&bold=true`
  const saved = findSavedBook(savedBooks, book)
  const hasPlan = !!saved?.lessonPlan
  return (
    <div style={{ flexShrink: 0, width: 140, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <img
        src={book.coverImage || fallback}
        onError={e => { e.target.src = fallback }}
        alt={book.title}
        onClick={() => onViewDetail?.({ id: book.id, title: book.title, author: book.author, coverImage: book.coverImage, tagline: book.tagline })}
        style={{ width: 140, height: 190, objectFit: 'cover', borderRadius: 6, background: 'var(--cream-3)', boxShadow: '2px 4px 12px oklch(18% 0.015 65 / 0.10)', display: 'block', cursor: onViewDetail ? 'pointer' : 'default' }}
      />
      <div>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 12.5, color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.3, marginBottom: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {book.title}
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, color: 'var(--ink-4)', marginBottom: 6 }}>{book.author}</p>
      </div>
      <button
        onClick={() => hasPlan
          ? onBuildPlan({ id: book.id, title: book.title, author: book.author })
          : onViewDetail?.({ id: book.id, title: book.title, author: book.author, coverImage: book.coverImage, tagline: book.tagline })}
        style={{ fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 500, color: 'var(--accent)', background: 'var(--accent-light)', border: 'none', cursor: 'pointer', padding: '5px 0', borderRadius: 6, textAlign: 'center', marginTop: 'auto' }}
        onMouseEnter={e => e.currentTarget.style.background = 'oklch(90% 0.06 168)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--accent-light)'}
      >
        Open →
      </button>
    </div>
  )
}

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
  const [aiMode, setAiMode] = useState(false)
  const [lastQuery, setLastQuery] = useState('')
  const [generatingId, setGeneratingId] = useState(null)
  const [openingStarterId, setOpeningStarterId] = useState(null)
  const [generationError, setGenerationError] = useState(null)
  const [loadingMoreId, setLoadingMoreId] = useState(null)
  const [loadMoreError, setLoadMoreError] = useState(null)
  const [activeBookId, setActiveBookId] = useState(null)
  const [detailBook, setDetailBook] = useState(null)
  const [detailOriginView, setDetailOriginView] = useState('home')
  const [searchSheetOpen, setSearchSheetOpen] = useState(false)
  const [searchSheetTab, setSearchSheetTab] = useState('books') // 'books' | 'notes'
  const [selectedTopic, setSelectedTopic] = useState('All')
  const [kindleImportOpen, setKindleImportOpen] = useState(false)
  const [removePending, setRemovePending] = useState(null)

  function handleRemoveBook(bookId) {
    const book = store.savedBooks.find((b) => b.id === bookId)
    if (!book) return

    if (removePending) {
      clearTimeout(removePending.timerId)
      store.removeBook(removePending.book.id)
      setRemovePending(null)
    }

    const isStarter = book.id.startsWith('starter-')
    const timerId = setTimeout(() => {
      store.removeBook(bookId)
      setRemovePending(null)
    }, 6000)
    setRemovePending({ book, timerId, isStarter })
  }

  function handleUndoRemove() {
    if (!removePending) return
    clearTimeout(removePending.timerId)
    store.restoreBook(removePending.book)
    setRemovePending(null)
  }

  const visibleBooks = removePending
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

  async function handleSearch(query, useAi = aiMode) {
    if (isOffline) {
      setSearchError('No internet connection. Connect to search for books.')
      setView('results')
      return
    }
    addSearch(query)
    setLastQuery(query)
    setSearching(true)
    setSearchError(null)
    setSearchResults([])
    setView('results')
    try {
      const results = useAi ? await aiSearchBooks(query) : await searchBooks(query)
      setSearchResults(results)
    } catch (err) {
      setSearchError(navigator.onLine ? 'Search failed. Make sure the server is running.' : 'No internet connection.')
    } finally {
      setSearching(false)
    }
  }

  async function handleToggleAiMode() {
    const next = !aiMode
    setAiMode(next)
    if (lastQuery && view === 'results') {
      await handleSearch(lastQuery, next)
    }
  }

  async function handleBuildPlan(book) {
    // Check BEFORE adding — uses current state, not stale post-addBook state
    const existing = findSavedBook(store.savedBooks, book)
    if (existing?.lessonPlan) {
      setActiveBookId(existing.id)
      setView('lesson')
      return
    }
    if (existing) book = { ...book, id: existing.id }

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

  function handleViewDetail(book) {
    setDetailBook(book)
    setDetailOriginView(view)
    setView('book-detail')
  }

  // Starter shelf plans ship inside the app: reuse a stored copy (matched by id or title), else load the bundled plan. Never calls the API.
  async function handleOpenStarterBook(starter) {
    const existing = findSavedBook(store.savedBooks, starter)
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
      store.addBook({ id: starter.id, title: starter.title, author: starter.author, summary: starter.summary, cover: starter.cover, coverImage: starter.coverImage || null, starter: true })
      store.saveLessonPlan(starter.id, planModules.map((m) => ({ ...m, id: crypto.randomUUID(), status: 'not_started', completedAt: null })))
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
  const masteredCount = store.savedBooks.reduce((acc, b) =>
    acc + (b.lessonPlan?.modules?.filter(m => m.status === 'applied' || m.status === 'practiced').length ?? 0), 0)

  const activeTab = view === 'search' ? 'search'
    : view === 'library' ? 'library'
    : view === 'stats' ? 'stats'
    : 'home'

  return (
    <TTSProvider>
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
                aiMode={aiMode}
                onToggleAi={handleToggleAiMode}
                onSearch={handleSearchSheetSearch}
                onBuildPlan={handleSearchSheetBuildPlan}
                generatingId={generatingId}
                loading={searching}
                autoFocus
                dropUp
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
        {/* ── First-launch home (no books) ── */}
        {view === 'home' && store.savedBooks.length === 0 && (
          <>
            <div style={{ marginBottom: 'var(--section-gap)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--hero-size)', fontWeight: 300, color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 'var(--hero-leading)', margin: 0 }}>
                  Every book you read<br />deserves a proper lesson.
                </h1>
                <div style={{
                  flexShrink: 0,
                  background: 'var(--accent-light)',
                  border: '1px solid oklch(80% 0.07 168)',
                  borderRadius: 99,
                  padding: '4px 10px',
                  fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
                  color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em',
                  whiteSpace: 'nowrap', marginTop: 4,
                }}>
                  Science-backed
                </div>
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-3)', maxWidth: '46ch', lineHeight: 1.6, marginBottom: 16 }}>
                Search for any non-fiction book and get a structured, science-backed lesson plan — built around how you actually retain things.
              </p>
              <Onboarding />
            </div>
            <div className="desktop-search-only">
              <SearchBar aiMode={aiMode} onToggleAi={handleToggleAiMode} onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} searchHistory={searchHistory} onRemoveHistory={removeSearch} />
            </div>
            <AuthorTicker />
            <StarterShelf savedBooks={store.savedBooks} onOpenBook={handleOpenStarterBook} onViewDetail={handleViewDetail} openingId={openingStarterId} />
            <SavedLibrary
              savedBooks={store.savedBooks}
              onResume={handleResume}
              onViewLibrary={() => setView('library')}
            />
          </>
        )}

        {/* ── Returning-user home (has books) ── */}
        {view === 'home' && store.savedBooks.length > 0 && (
          <>
            {/* Streak hero card */}
            <div style={{
              background: 'var(--accent-light)',
              border: '0.5px solid oklch(85% 0.06 168)',
              borderRadius: 14,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 28,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FlatFlameIcon />
                <div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 600, color: 'var(--accent)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                    {store.streak}
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10, color: 'oklch(42% 0.09 168)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: 2 }}>
                    day streak
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 20 }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600, color: 'var(--accent)', lineHeight: 1 }}>{masteredCount}</div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10, color: 'oklch(48% 0.09 168)', letterSpacing: '0.03em', textTransform: 'uppercase', marginTop: 2 }}>mastered</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600, color: 'var(--accent)', lineHeight: 1 }}>{store.savedBooks.length}</div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10, color: 'oklch(48% 0.09 168)', letterSpacing: '0.03em', textTransform: 'uppercase', marginTop: 2 }}>books</div>
                </div>
              </div>
            </div>

            {/* Daily Insight */}
            <DailyInsightCard savedBooks={store.savedBooks} />

            {/* Desktop search */}
            <div className="desktop-search-only" style={{ marginBottom: 24 }}>
              <SearchBar aiMode={aiMode} onToggleAi={handleToggleAiMode} onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} searchHistory={searchHistory} onRemoveHistory={removeSearch} />
            </div>

            {/* Review time — teal card treatment */}
            {dueModules.length > 0 && (
              <div style={{ marginBottom: 'var(--section-gap)' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FlatBrainIcon /> Review time
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {dueModules.map(({ book, module, daysSince }) => (
                    <button
                      key={module.id}
                      onClick={() => handleResume(book)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '11px 14px', borderRadius: 10, gap: 12,
                        background: 'var(--accent-light)', border: '0.5px solid oklch(85% 0.06 168)',
                        cursor: 'pointer', textAlign: 'left', width: '100%',
                        transition: 'opacity 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 13.5, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 2 }}>
                          {module.title}
                        </p>
                        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-3)' }}>
                          {book.title} · {daysSince}d ago
                        </p>
                      </div>
                      <span style={{
                        fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
                        color: 'white', background: 'var(--accent)',
                        padding: '4px 10px', borderRadius: 99, flexShrink: 0,
                        letterSpacing: '0.03em',
                      }}>
                        Review
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Continue reading */}
            <SavedLibrary
              savedBooks={store.savedBooks}
              onResume={handleResume}
              onViewLibrary={() => setView('library')}
            />

            {/* Recommendations */}
            <RecommendationsShelf
              savedBooks={store.savedBooks}
              onBuildPlan={handleBuildPlan}
              onViewDetail={handleViewDetail}
            />

            {/* Starter shelf */}
            <StarterShelf savedBooks={store.savedBooks} onOpenBook={handleOpenStarterBook} onViewDetail={handleViewDetail} openingId={openingStarterId} />
          </>
        )}

        {/* ── Search page ── */}
        {view === 'search' && (
          <>
            <div style={{ marginBottom: 12 }}>
              <SearchBar
                aiMode={aiMode}
                onToggleAi={handleToggleAiMode}
                onSearch={q => { setSelectedTopic('All'); handleSearch(q) }}
                onBuildPlan={handleBuildPlan}
                generatingId={generatingId}
                loading={searching}
                searchHistory={[]}
                onRemoveHistory={removeSearch}
                autoFocus
              />
            </div>

            {/* Books / Notes tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: 0 }}>
              {['books', 'notes'].map(t => (
                <button
                  key={t}
                  onClick={() => setSearchSheetTab(t)}
                  style={{
                    flex: 1, padding: '10px 0',
                    fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
                    color: searchSheetTab === t ? 'var(--accent)' : 'var(--ink-3)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    borderBottom: searchSheetTab === t ? '2px solid var(--accent)' : '2px solid transparent',
                    marginBottom: -1, textTransform: 'capitalize',
                    transition: 'color 0.15s',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {searchSheetTab === 'books' && (
              <>
                {/* Topic chips */}
                <div style={{ display: 'flex', gap: 8, padding: '12px 0 4px', overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
                  {['All', 'Habits', 'Leadership', 'Psychology', 'Finance', 'Productivity', 'Strategy', 'Communication'].map(topic => (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopic(topic)}
                      style={{
                        padding: '5px 14px', borderRadius: 99, border: '1px solid',
                        borderColor: selectedTopic === topic ? 'oklch(70% 0.08 168)' : 'var(--border-2)',
                        background: selectedTopic === topic ? 'var(--accent-light)' : 'none',
                        color: selectedTopic === topic ? 'var(--accent)' : 'var(--ink-3)',
                        fontFamily: 'var(--font-sans)', fontSize: 12.5,
                        fontWeight: selectedTopic === topic ? 500 : 400,
                        cursor: 'pointer', flexShrink: 0,
                        transition: 'all 0.15s',
                      }}
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                {/* Topic-filtered curated books */}
                {selectedTopic !== 'All' && (() => {
                  const topicBooks = getCuratedByTopic(selectedTopic)
                  return topicBooks.length > 0 ? (
                    <div style={{ marginTop: 16 }}>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
                        {selectedTopic} picks
                      </p>
                      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {topicBooks.map(book => (
                          <CuratedCard key={book.id} book={book} onBuildPlan={handleBuildPlan} onViewDetail={(b) => { setSearchSheetOpen(false); handleViewDetail(b) }} savedBooks={store.savedBooks} />
                        ))}
                      </div>
                    </div>
                  ) : null
                })()}

                {/* Recent searches (shown only on All tab) */}
                {selectedTopic === 'All' && searchHistory.length > 0 && (
                  <div style={{ marginTop: 20 }}>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
                      Recent
                    </p>
                    {searchHistory.map(q => (
                      <div key={q} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: 'var(--ink-4)', flexShrink: 0 }}>
                          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                        </svg>
                        <button
                          onClick={() => handleSearch(q)}
                          style={{ flex: 1, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink)', padding: 0 }}
                        >
                          {q}
                        </button>
                        <button
                          onClick={() => removeSearch(q)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-4)', fontSize: 16, padding: '2px 4px', lineHeight: 1 }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {selectedTopic === 'All' && searchHistory.length === 0 && (
                  <StarterShelf savedBooks={store.savedBooks} onOpenBook={(b) => { setSearchSheetOpen(false); handleOpenStarterBook(b) }} onViewDetail={(b) => { setSearchSheetOpen(false); handleViewDetail(b) }} openingId={openingStarterId} />
                )}
              </>
            )}

            {searchSheetTab === 'notes' && (() => {
              const noteItems = store.savedBooks.flatMap(b =>
                (b.lessonPlan?.modules || [])
                  .filter(m => m.notes?.trim())
                  .map(m => ({ book: b, module: m }))
              )
              return noteItems.length > 0 ? (
                <div style={{ marginTop: 16 }}>
                  {noteItems.map(({ book, module }) => (
                    <button
                      key={module.id}
                      onClick={() => handleResume(book)}
                      style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', padding: '12px 0', cursor: 'pointer' }}
                    >
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.03em', textTransform: 'uppercase', marginBottom: 3 }}>
                        {book.title}
                      </p>
                      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 13.5, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 3 }}>{module.title}</p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.5 }}>
                        {module.notes.slice(0, 100)}{module.notes.length > 100 ? '…' : ''}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-4)', marginTop: 24, lineHeight: 1.6 }}>
                  Notes you write in lesson modules will appear here.
                </p>
              )
            })()}

            <div style={{ marginTop: 32 }}>
              <AuthorTicker />
            </div>
          </>
        )}

        {view === 'results' && (
          <>
            <div style={{ marginBottom: 32 }}>
              <SearchBar aiMode={aiMode} onToggleAi={handleToggleAiMode} onSearch={handleSearch} onBuildPlan={handleBuildPlan} generatingId={generatingId} loading={searching} searchHistory={searchHistory} onRemoveHistory={removeSearch} />
            </div>
            <BookResults
              books={searchResults}
              loading={searching}
              error={searchError}
              onBuildPlan={handleBuildPlan}
              onViewDetail={handleViewDetail}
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

        {view === 'book-detail' && detailBook && (
          <BookDetailView
            book={detailBook}
            onBuildPlan={(b) => (b.slug ? handleOpenStarterBook(b) : handleBuildPlan(b))}
            onBack={() => setView(detailOriginView)}
            savedBooks={store.savedBooks}
            generatingId={generatingId}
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

      <MiniPlayer onNavigate={handleResume} />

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
              setSearchSheetOpen(false)
              setView(id)
            }}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
    </TTSProvider>
  )
}
