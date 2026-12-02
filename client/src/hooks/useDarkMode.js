import { useState, useEffect } from 'react'

export function useDarkMode() {
  const [dark, setDark] = useState(() => {
    try {
      const stored = localStorage.getItem('ll_dark_mode')
      if (stored !== null) return JSON.parse(stored)
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    try { localStorage.setItem('ll_dark_mode', JSON.stringify(dark)) } catch {}
  }, [dark])

  return [dark, setDark]
}
