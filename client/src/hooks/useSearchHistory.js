import { useLocalStorage } from './useLocalStorage'

const KEY = 'booklearn_search_history'
const MAX = 5

export function useSearchHistory() {
  const [history, setHistory] = useLocalStorage(KEY, [])

  function addSearch(query) {
    if (!query?.trim()) return
    setHistory(prev => {
      const filtered = (prev || []).filter(q => q.toLowerCase() !== query.toLowerCase())
      return [query, ...filtered].slice(0, MAX)
    })
  }

  function removeSearch(query) {
    setHistory(prev => (prev || []).filter(q => q !== query))
  }

  return { history: history || [], addSearch, removeSearch }
}
