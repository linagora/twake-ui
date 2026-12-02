import { useEffect, useState } from 'react'

// Wire format that other breakpoints providers already speak: never rename
const WIDTH_REQUEST = 'UI-breakpoints-needParentBreakpoints'
const WIDTH_PREFIX = 'UI-breakpoints-value:'
const WIDTH = new RegExp(`^${WIDTH_PREFIX}(\\d+)$`)
const RESIZE_THROTTLE_MS = 100

const isOwnFrame = (source: MessageEventSource | null): source is Window => {
  for (let i = 0; i < window.frames.length; i++) {
    if (window.frames[i] === source) return true
  }
  return false
}

/**
 * Answers the frames of this document asking for its width, and sends it
 * again on resize (at most every 100 ms): only to a frame of this document,
 * at the origin of its last request
 */
export const useAnswerFramesWithWidth = (): void => {
  useEffect(() => {
    const origins = new WeakMap<Window, string>()
    let resizeTimer: ReturnType<typeof setTimeout> | undefined
    const send = (source: Window, origin: string): void =>
      source.postMessage(`${WIDTH_PREFIX}${window.innerWidth}`, origin)

    const handleMessage = (event: MessageEvent): void => {
      if (event.data !== WIDTH_REQUEST) return
      // An opaque origin (sandboxed frame) cannot be targeted
      if (event.origin === 'null' || !isOwnFrame(event.source)) return
      origins.set(event.source, event.origin)
      send(event.source, event.origin)
    }
    const sendToFrames = (): void => {
      resizeTimer = undefined
      for (let i = 0; i < window.frames.length; i++) {
        const origin = origins.get(window.frames[i])
        if (origin !== undefined) send(window.frames[i], origin)
      }
    }
    const handleResize = (): void => {
      resizeTimer ??= setTimeout(sendToFrames, RESIZE_THROTTLE_MS)
    }

    window.addEventListener('message', handleMessage)
    window.addEventListener('resize', handleResize)
    return (): void => {
      clearTimeout(resizeTimer)
      window.removeEventListener('message', handleMessage)
      window.removeEventListener('resize', handleResize)
    }
  }, [])
}

/**
 * The width of the parent window when `enabled` in a frame, asked at any
 * origin and accepted from the parent window only; null otherwise
 */
export const useParentWidth = (enabled: boolean): number | null => {
  const [width, setWidth] = useState<number | null>(null)

  useEffect(() => {
    if (!enabled || window.parent === window) return
    const parent = window.parent

    const handleMessage = (event: MessageEvent): void => {
      if (event.source !== parent) return
      const match = typeof event.data === 'string' && WIDTH.exec(event.data)
      if (match) setWidth(Number(match[1]))
    }

    window.addEventListener('message', handleMessage)
    parent.postMessage(WIDTH_REQUEST, '*')
    return (): void => window.removeEventListener('message', handleMessage)
  }, [enabled])

  return enabled ? width : null
}
