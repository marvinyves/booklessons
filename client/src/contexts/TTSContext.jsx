import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import { TextToSpeech } from '@capacitor-community/text-to-speech'

function stripMd(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#+\s/gm, '')
    .trim()
}

const TTSContext = createContext(null)

export function TTSProvider({ children }) {
  const [status, setStatus] = useState('idle') // 'idle' | 'playing' | 'paused'
  const [track, setTrack] = useState(null)     // { moduleId, moduleTitle, bookTitle, book }

  const cancelledRef = useRef(false)
  const resumeIdx = useRef(0)
  const segsRef = useRef([])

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
      setStatus('idle')
      resumeIdx.current = 0
    }
  }, [])

  const startTrack = useCallback((segments, metadata) => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
    segsRef.current = segments
    resumeIdx.current = 0
    setTrack(metadata)
    // Let stop settle before speaking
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
