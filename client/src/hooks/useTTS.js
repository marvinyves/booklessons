import { useState, useRef, useCallback, useEffect } from 'react'
import { TextToSpeech } from '@capacitor-community/text-to-speech'

function stripMd(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#+\s/gm, '')
    .trim()
}

export function useTTS(segments) {
  const [status, setStatus] = useState('idle') // 'idle' | 'playing' | 'paused'
  const [currentIdx, setCurrentIdx] = useState(-1)
  const resumeIdx = useRef(0)
  const cancelledRef = useRef(false)
  const segsRef = useRef(segments)
  segsRef.current = segments

  useEffect(() => () => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
  }, [])

  const speakFrom = useCallback(async (startIdx) => {
    cancelledRef.current = false
    const segs = segsRef.current

    for (let idx = startIdx; idx < segs.length; idx++) {
      if (cancelledRef.current) break

      setCurrentIdx(idx)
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
      setCurrentIdx(-1)
      resumeIdx.current = 0
    }
  }, [])

  const play = useCallback(() => {
    const from = status === 'paused' ? resumeIdx.current : 0
    speakFrom(from)
  }, [status, speakFrom])

  const pause = useCallback(() => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
    setStatus('paused')
  }, [])

  const stop = useCallback(() => {
    cancelledRef.current = true
    TextToSpeech.stop().catch(() => {})
    setStatus('idle')
    setCurrentIdx(-1)
    resumeIdx.current = 0
  }, [])

  return { status, currentIdx, play, pause, stop }
}
