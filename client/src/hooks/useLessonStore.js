import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'booklearn_session'

const defaultSession = {
  savedBooks: [],
  lastAccessedBookId: null,
  streak: 0,
  lastActivityDate: null,
  totalModulesDone: 0,
}

function computeStreak(lastDate, currentStreak) {
  const today = new Date().toDateString()
  if (!lastDate) return { streak: 1, lastActivityDate: today }
  if (lastDate === today) return { streak: currentStreak, lastActivityDate: today }
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  if (lastDate === yesterday) return { streak: currentStreak + 1, lastActivityDate: today }
  return { streak: 1, lastActivityDate: today }
}

export function useLessonStore() {
  const [session, setSession] = useLocalStorage(STORAGE_KEY, defaultSession)

  const savedBooks = session.savedBooks || []
  const lastAccessedBookId = session.lastAccessedBookId
  const streak = session.streak || 0
  const totalModulesDone = session.totalModulesDone || 0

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
      const wasApplied = prev.savedBooks
        .find(b => b.id === bookId)?.lessonPlan?.modules
        .find(m => m.id === moduleId)?.status === 'applied'
      const becomingApplied = status === 'applied' && !wasApplied
      const { streak: newStreak, lastActivityDate } = becomingApplied
        ? computeStreak(prev.lastActivityDate, prev.streak || 0)
        : { streak: prev.streak || 0, lastActivityDate: prev.lastActivityDate }

      return {
        ...prev,
        streak: newStreak,
        lastActivityDate,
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

  function getBook(bookId) {
    return savedBooks.find((b) => b.id === bookId) || null
  }

  return {
    savedBooks,
    lastAccessedBookId,
    streak,
    totalModulesDone,
    addBook,
    removeBook,
    saveLessonPlan,
    appendModules,
    updateModuleStatus,
    updateModuleNotes,
    updateModuleHighlights,
    setLastAccessed,
    getBook,
  }
}
