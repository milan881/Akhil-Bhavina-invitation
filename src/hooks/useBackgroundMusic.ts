import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

import { music as musicConfig } from '@/data'

const FADE_MS = 800
const FADE_STEP_MS = 40
const TARGET_VOLUME = 0.65

interface UseBackgroundMusicReturn {
  isPlaying: boolean
  isAvailable: boolean
  toggle: () => void
  audioRef: RefObject<HTMLAudioElement | null>
}

async function fadeVolume(
  audio: HTMLAudioElement,
  from: number,
  to: number,
  durationMs: number,
  isCurrentFade: () => boolean,
) {
  const steps = Math.max(1, Math.round(durationMs / FADE_STEP_MS))
  const delta = (to - from) / steps

  for (let step = 0; step < steps; step += 1) {
    if (!isCurrentFade()) return
    audio.volume = Math.min(1, Math.max(0, from + delta * (step + 1)))
    await new Promise((resolve) => window.setTimeout(resolve, FADE_STEP_MS))
  }

  if (isCurrentFade()) {
    audio.volume = Math.min(1, Math.max(0, to))
  }
}

/**
 * Background audio with autoplay, fade transitions, and graceful fallback
 * when the browser blocks autoplay or the audio asset is unavailable.
 */
export function useBackgroundMusic(): UseBackgroundMusicReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeTokenRef = useRef(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const isAvailable =
    musicConfig.enabled && Boolean(musicConfig.src) && !loadFailed

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = 0

    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onError = () => setLoadFailed(true)

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('error', onError)

    if (musicConfig.autoplay) {
      audio.muted = false
      const fadeToken = fadeTokenRef.current + 1
      fadeTokenRef.current = fadeToken

      void audio
        .play()
        .then(() => {
          if (fadeTokenRef.current === fadeToken) {
            return fadeVolume(audio, 0, TARGET_VOLUME, FADE_MS, () =>
              fadeTokenRef.current === fadeToken,
            )
          }
        })
        .catch((error: unknown) => {
          if (
            error instanceof DOMException &&
            (error.name === 'NotAllowedError' || error.name === 'AbortError')
          ) {
            return
          }

          setLoadFailed(true)
        })
    }

    return () => {
      fadeTokenRef.current += 1
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('error', onError)
    }
  }, [])

  const toggle = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || !isAvailable) return

    const fadeToken = fadeTokenRef.current + 1
    fadeTokenRef.current = fadeToken

    try {
      if (isPlaying) {
        await fadeVolume(audio, audio.volume, 0, FADE_MS, () =>
          fadeTokenRef.current === fadeToken,
        )
        if (fadeTokenRef.current !== fadeToken) return
        audio.pause()
      } else {
        audio.muted = false
        await audio.play()
        await fadeVolume(audio, 0, TARGET_VOLUME, FADE_MS, () =>
          fadeTokenRef.current === fadeToken,
        )
        if (fadeTokenRef.current !== fadeToken) return
      }
    } catch {
      setIsPlaying(false)
      setLoadFailed(true)
    }
  }, [isAvailable, isPlaying])

  return {
    isPlaying,
    isAvailable,
    toggle,
    audioRef,
  }
}
