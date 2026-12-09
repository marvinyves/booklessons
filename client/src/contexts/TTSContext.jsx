import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import { TextToSpeech } from '@capacitor-community/text-to-speech'

function stripMd(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#+\s/gm, '')
    .trim()
}

function buildModuleSegments(module) {
  return [
    module.quickSummary && { text: module.quickSummary },
    module.detailedBreakdown && { text: module.detailedBreakdown },
    module.keyWisdom && { text: module.keyWisdom },
    module.dailyReflection && { text: module.dailyReflection },
    module.deliberatePracticeTask && { text: module.deliberatePracticeTask },
  ].filter(Boolean)
}

const TTSContext = createContext(null)

export function TTSProvider({ children }) {
  const [status, setStatus] = useState('idle') // 'idle' | 'playing' | 'paused'
  const [track, setTrack] = useState(null)     // { moduleId, moduleTitle, bookTitle, book, moduleIndex, totalModules }

  const cancelledRef = useRef(false)
  const resumeIdx = useRef(0)
  const segsRef = useRef([])
  const trackRef = useRef(null) // mirrors track for access inside async speakFrom

  useEffect(() => () => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
  }, [])

  const speakFrom = useCallback(async (startIdx) => {
    cancelledRef.current = false
    const segs = segsRef.current

    for (let idx = startIdx; idx < segs.length; idx++) {
      if (cancelledRef.current) break
      resumeIdx.current = idx
      setStatus('playing')
      try {
        await TextToSpeech.speak({
          text: stripMd(segs[idx].text),
          lang: 'en-US',
          rate: 0.9,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        })
      } catch {
        break
      }
    }

    if (!cancelledRef.current) {
      // Try auto-advance to next module
      const current = trackRef.current
      if (current?.book?.lessonPlan?.modules) {
        const modules = current.book.lessonPlan.modules
        const currentIdx = modules.findIndex(m => m.id === current.moduleId)
        if (currentIdx >= 0 && currentIdx < modules.length - 1) {
          const next = modules[currentIdx + 1]
          const nextSegs = buildModuleSegments(next)
          if (nextSegs.length > 0) {
            const nextTrack = {
              moduleId: next.id,
              moduleTitle: next.title,
              bookTitle: current.bookTitle,
              book: current.book,
              moduleIndex: currentIdx + 1,
              totalModules: modules.length,
            }
            trackRef.current = nextTrack
            setTrack(nextTrack)
            segsRef.current = nextSegs
            resumeIdx.current = 0
            // Brief pause between modules before continuing
            setTimeout(() => { if (!cancelledRef.current) speakFrom(0) }, 600)
            return
          }
        }
      }
      // No next module — natural end
      setStatus('idle')
      resumeIdx.current = 0
    }
  }, [])

  const startTrack = useCallback((segments, metadata) => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
    segsRef.current = segments
    resumeIdx.current = 0

    // Enrich with module position for the "X of Y" counter
    let enriched = metadata
    if (metadata?.book?.lessonPlan?.modules) {
      const modules = metadata.book.lessonPlan.modules
      const moduleIndex = modules.findIndex(m => m.id === metadata.moduleId)
      enriched = { ...metadata, moduleIndex, totalModules: modules.length }
    }
    trackRef.current = enriched
    setTrack(enriched)
    setTimeout(() => speakFrom(0), 80)
  }, [speakFrom])

  const pause = useCallback(() => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
    setStatus('paused')
  }, [])

  const resume = useCallback(() => {
    speakFrom(resumeIdx.current)
  }, [speakFrom])

  const stop = useCallback(() => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
    setStatus('idle')
    resumeIdx.current = 0
    trackRef.current = null
    setTrack(null)
  }, [])

  return (
    <TTSContext.Provider value={{ status, track, startTrack, pause, resume, stop }}>
      {children}
    </TTSContext.Provider>
  )
}

export function useTTSContext() {
  const ctx = useContext(TTSContext)
  if (!ctx) throw new Error('useTTSContext must be inside TTSProvider')
  return ctx
}
