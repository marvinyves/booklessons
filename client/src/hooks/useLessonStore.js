import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'booklearn_session'

const defaultSession = {
  savedBooks: [],
  lastAccessedBookId: null,
  streak: 0,
  lastActivityDate: null,
  totalModulesDone: 0,
  appliedStreak: 0,
  lastAppliedDate: null,
}

const normTitle = (t) => (t || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/^(the|a) /, '').replace(/\s+/g, ' ').trim()

// Saved books can carry a different id than the shelf/search entry (Google Books id vs curated id),
// so match by id first, then by normalized title, preferring an entry that already has a lesson plan.
export function findSavedBook(savedBooks, book) {
  if (!book) return null
  const t = normTitle(book.title)
  const matches = (savedBooks || []).filter(b => b.id === book.id || (t && normTitle(b.title) === t))
  return matches.find(b => b.lessonPlan) || matches[0] || null
}

function computeStreak(lastDate, currentStreak) {
  const today = new Date().toDateString()
  if (!lastDate) return { streak: 1, lastActivityDate: today }
  if (lastDate === today) return { streak: currentStreak, lastActivityDate: today }
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  if (lastDate === yesterday) return { streak: currentStreak + 1, lastActivityDate: today }
  return { streak: 1, lastActivityDate: today }
}

function computeAppliedStreak(lastDate, currentStreak) {
  const today = new Date().toDateString()
  if (!lastDate) return { appliedStreak: 1, lastAppliedDate: today }
  if (lastDate === today) return { appliedStreak: currentStreak, lastAppliedDate: today }
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  if (lastDate === yesterday) return { appliedStreak: currentStreak + 1, lastAppliedDate: today }
  return { appliedStreak: 1, lastAppliedDate: today }
}

export function useLessonStore() {
  const [session, setSession] = useLocalStorage(STORAGE_KEY, defaultSession)

  const savedBooks = session.savedBooks || []
  const lastAccessedBookId = session.lastAccessedBookId
  const streak = session.streak || 0
  const totalModulesDone = session.totalModulesDone || 0
  const appliedStreak = session.appliedStreak || 0

  function addBook(book) {
    setSession((prev) => {
      const exists = prev.savedBooks.find((b) => b.id === book.id)
      if (exists) return prev
      return {
        ...prev,
        savedBooks: [{ ...book, addedAt: new Date().toISOString(), lastAccessedAt: new Date().toISOString(), lessonPlan: null }, ...prev.savedBooks],
        lastAccessedBookId: book.id,
      }
    })
  }

  function removeBook(bookId) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.filter((b) => b.id !== bookId),
      lastAccessedBookId: prev.lastAccessedBookId === bookId ? null : prev.lastAccessedBookId,
    }))
  }

  function saveLessonPlan(bookId, modules) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.map((b) =>
        b.id === bookId
          ? {
              ...b,
              lastAccessedAt: new Date().toISOString(),
              lessonPlan: {
                id: crypto.randomUUID(),
                bookId,
                generatedAt: new Date().toISOString(),
                modules,
              },
            }
          : b
      ),
    }))
  }

  function updateModuleStatus(bookId, moduleId, status) {
    setSession((prev) => {
      const prevStatus = prev.savedBooks
        .find(b => b.id === bookId)?.lessonPlan?.modules
        .find(m => m.id === moduleId)?.status
      const becomingApplied = status === 'applied' && prevStatus !== 'applied'
      const becomingEngaged = (status === 'applied' || status === 'practiced') &&
        prevStatus !== 'applied' && prevStatus !== 'practiced'

      const { streak: newStreak, lastActivityDate } = becomingApplied
        ? computeStreak(prev.lastActivityDate, prev.streak || 0)
        : { streak: prev.streak || 0, lastActivityDate: prev.lastActivityDate }

      const { appliedStreak: newAppliedStreak, lastAppliedDate } = becomingEngaged
        ? computeAppliedStreak(prev.lastAppliedDate, prev.appliedStreak || 0)
        : { appliedStreak: prev.appliedStreak || 0, lastAppliedDate: prev.lastAppliedDate }

      return {
        ...prev,
        streak: newStreak,
        lastActivityDate,
        appliedStreak: newAppliedStreak,
        lastAppliedDate,
        totalModulesDone: (prev.totalModulesDone || 0) + (becomingApplied ? 1 : 0),
        savedBooks: prev.savedBooks.map((b) => {
          if (b.id !== bookId || !b.lessonPlan) return b
          return {
            ...b,
            lastAccessedAt: new Date().toISOString(),
            lessonPlan: {
              ...b.lessonPlan,
              modules: b.lessonPlan.modules.map((m) =>
                m.id === moduleId
                  ? { ...m, status, completedAt: status === 'applied' ? new Date().toISOString() : m.completedAt }
                  : m
              ),
            },
          }
        }),
      }
    })
  }

  function updateModuleHighlights(bookId, moduleId, highlights) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.map((b) => {
        if (b.id !== bookId || !b.lessonPlan) return b
        return {
          ...b,
          lessonPlan: {
            ...b.lessonPlan,
            modules: b.lessonPlan.modules.map((m) =>
              m.id === moduleId ? { ...m, highlights } : m
            ),
          },
        }
      }),
    }))
  }

  function updateModuleNotes(bookId, moduleId, notes) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.map((b) => {
        if (b.id !== bookId || !b.lessonPlan) return b
        return {
          ...b,
          lessonPlan: {
            ...b.lessonPlan,
            modules: b.lessonPlan.modules.map((m) =>
              m.id === moduleId ? { ...m, notes } : m
            ),
          },
        }
      }),
    }))
  }

  function appendModules(bookId, newModules) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.map((b) =>
        b.id === bookId && b.lessonPlan
          ? { ...b, lessonPlan: { ...b.lessonPlan, modules: [...b.lessonPlan.modules, ...newModules] } }
          : b
      ),
    }))
  }

  function setLastAccessed(bookId) {
    setSession((prev) => ({
      ...prev,
      lastAccessedBookId: bookId,
      savedBooks: prev.savedBooks.map((b) =>
        b.id === bookId ? { ...b, lastAccessedAt: new Date().toISOString() } : b
      ),
    }))
  }

  function clearBookProgress(bookId) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.map((b) =>
        b.id === bookId ? { ...b, lessonPlan: null } : b
      ),
    }))
  }

  function restoreBook(book) {
    setSession((prev) => ({
      ...prev,
      savedBooks: prev.savedBooks.some((b) => b.id === book.id)
        ? prev.savedBooks.map((b) => (b.id === book.id ? book : b))
        : [book, ...prev.savedBooks],
    }))
  }

  function getBook(bookId) {
    return savedBooks.find((b) => b.id === bookId) || null
  }

  return {
    savedBooks,
    lastAccessedBookId,
    streak,
    appliedStreak,
    totalModulesDone,
    addBook,
    removeBook,
    clearBookProgress,
    restoreBook,
    saveLessonPlan,
    appendModules,
    updateModuleStatus,
    updateModuleNotes,
    updateModuleHighlights,
    setLastAccessed,
    getBook,
  }
}
