import { useState, useRef, useCallback, useEffect } from 'react'

function stripMd(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#+\s/gm, '')
    .trim()
}

// Android Chrome has a known bug where speech synthesis silently stops after ~15s.
// The fix: a keep-alive interval that calls pause()+resume() every 10s while speaking.
function startKeepAlive() {
  return setInterval(() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause()
      window.speechSynthesis.resume()
    }
  }, 10000)
}


export function useTTS(segments) {
  const [status, setStatus] = useState('idle') // 'idle' | 'playing' | 'paused'
  const [currentIdx, setCurrentIdx] = useState(-1)
  const resumeIdx = useRef(0)
  const segsRef = useRef(segments)
  const keepAliveRef = useRef(null)
  segsRef.current = segments

  function clearKeepAlive() {
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current)
      keepAliveRef.current = null
    }
  }

  useEffect(() => () => {
    clearKeepAlive()
    window.speechSynthesis?.cancel()
  }, [])

  const speakFrom = useCallback((idx) => {
    const segs = segsRef.current
    if (idx >= segs.length) {
      clearKeepAlive()
      setStatus('idle')
      setCurrentIdx(-1)
      resumeIdx.current = 0
      return
    }

    const utter = new SpeechSynthesisUtterance(stripMd(segs[idx].text))
    utter.rate = 0.92
    utter.pitch = 1.0

    const voices = window.speechSynthesis.getVoices()
    const english = voices.find(v => /en[-_]US/i.test(v.lang)) ||
                    voices.find(v => /en/i.test(v.lang))
    if (english) utter.voice = english

    utter.onstart = () => {
      setCurrentIdx(idx)
      resumeIdx.current = idx
      setStatus('playing')
    }
    utter.onend = () => speakFrom(idx + 1)
    utter.onerror = (e) => {
      if (e.error !== 'interrupted') {
        clearKeepAlive()
        setStatus('idle')
        setCurrentIdx(-1)
      }
    }

    // resume() before speak() — fixes Android WebView's internal paused-state bug
    window.speechSynthesis.resume()
    window.speechSynthesis.speak(utter)
  }, [])

  const play = useCallback(() => {
    clearKeepAlive()
    window.speechSynthesis.cancel()
    const from = status === 'paused' ? resumeIdx.current : 0
    setStatus('playing')
    // speak() must be called synchronously within the user gesture on Android WebView
    keepAliveRef.current = startKeepAlive()
    speakFrom(from)
  }, [status, speakFrom])

  const pause = useCallback(() => {
    clearKeepAlive()
    window.speechSynthesis.cancel()
    setStatus('paused')
  }, [])

  const stop = useCallback(() => {
    clearKeepAlive()
    window.speechSynthesis.cancel()
    setStatus('idle')
    setCurrentIdx(-1)
    resumeIdx.current = 0
  }, [])

  return { status, currentIdx, play, pause, stop }
}
