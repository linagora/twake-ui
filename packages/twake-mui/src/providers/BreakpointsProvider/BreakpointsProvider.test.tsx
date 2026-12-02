// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { BreakpointsProvider, useBreakpoints } from '../../index.js'

const PARENT_ORIGIN = 'https://drive.example.com'
const REQUEST = 'UI-breakpoints-needParentBreakpoints'

const Probe = (): React.ReactElement => {
  const { isMobile } = useBreakpoints()
  return <span>{isMobile ? 'mobile' : 'not mobile'}</span>
}

/** A real window, for a parent or a child frame: jsdom tests run at the top */
const makeFrame = (): { element: HTMLIFrameElement; frameWindow: Window } => {
  const element = document.createElement('iframe')
  document.body.append(element)
  if (element.contentWindow === null) throw new Error('no frame window')
  return { element, frameWindow: element.contentWindow }
}

const receive = ({
  data,
  origin,
  source
}: {
  data: string
  origin: string
  source: Window
}): void =>
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data, origin, source }))
  })

/** This window as a frame of a parent window */
const inFrame = (): { parent: Window; ask: ReturnType<typeof vi.spyOn> } => {
  const { frameWindow: parent } = makeFrame()
  vi.spyOn(window, 'parent', 'get').mockReturnValue(parent)
  return { parent, ask: vi.spyOn(parent, 'postMessage') }
}

const renderProbe = (parentBasedIframe?: boolean): void => {
  render(
    <BreakpointsProvider parentBasedIframe={parentBasedIframe}>
      <Probe />
    </BreakpointsProvider>
  )
}

describe('BreakpointsProvider', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  describe('parentBasedIframe', () => {
    it('asks the parent at any origin and takes the width from the parent window only', () => {
      const { parent, ask } = inFrame()

      renderProbe(true)

      expect(ask).toHaveBeenCalledWith(REQUEST, '*')
      receive({
        data: 'UI-breakpoints-value:400',
        origin: PARENT_ORIGIN,
        source: window
      })
      expect(screen.getByText('not mobile')).toBeTruthy()
      receive({
        data: 'UI-breakpoints-value:400',
        origin: PARENT_ORIGIN,
        source: parent
      })
      expect(screen.getByText('mobile')).toBeTruthy()
    })

    it('asks nothing without parentBasedIframe', () => {
      const { parent, ask } = inFrame()

      renderProbe()

      expect(ask).not.toHaveBeenCalled()
      receive({
        data: 'UI-breakpoints-value:400',
        origin: PARENT_ORIGIN,
        source: parent
      })
      expect(screen.getByText('not mobile')).toBeTruthy()
    })

    it('ignores a width that is not a number', () => {
      const { parent } = inFrame()

      renderProbe(true)
      receive({
        data: 'UI-breakpoints-value:',
        origin: PARENT_ORIGIN,
        source: parent
      })
      expect(screen.getByText('not mobile')).toBeTruthy()
      receive({
        data: 'UI-breakpoints-value:wide',
        origin: PARENT_ORIGIN,
        source: parent
      })
      expect(screen.getByText('not mobile')).toBeTruthy()
    })
  })

  describe('as a parent', () => {
    it('gives its width to its own frames only, at their origin', () => {
      const { frameWindow: child } = makeFrame()
      const answer = vi.spyOn(child, 'postMessage')
      const stranger = makeFrame()
      const strangerAnswer = vi.spyOn(stranger.frameWindow, 'postMessage')
      stranger.element.remove()
      render(<BreakpointsProvider />)

      receive({ data: REQUEST, origin: PARENT_ORIGIN, source: child })
      receive({
        data: REQUEST,
        origin: PARENT_ORIGIN,
        source: stranger.frameWindow
      })
      receive({ data: REQUEST, origin: 'null', source: child })

      expect(answer).toHaveBeenCalledTimes(1)
      expect(answer).toHaveBeenCalledWith(
        `UI-breakpoints-value:${window.innerWidth}`,
        PARENT_ORIGIN
      )
      expect(strangerAnswer).not.toHaveBeenCalled()
    })

    it('sends its width again on resize, at most every 100 ms, to the origin of the last request, while the frame is there', () => {
      vi.useFakeTimers()
      const { element, frameWindow: child } = makeFrame()
      const answer = vi.spyOn(child, 'postMessage')
      render(<BreakpointsProvider />)
      receive({ data: REQUEST, origin: PARENT_ORIGIN, source: child })
      receive({
        data: REQUEST,
        origin: 'https://other.example.com',
        source: child
      })
      answer.mockClear()

      window.dispatchEvent(new Event('resize'))
      window.dispatchEvent(new Event('resize'))
      window.dispatchEvent(new Event('resize'))
      expect(answer).not.toHaveBeenCalled()
      vi.advanceTimersByTime(100)
      expect(answer).toHaveBeenCalledTimes(1)
      expect(answer).toHaveBeenCalledWith(
        `UI-breakpoints-value:${window.innerWidth}`,
        'https://other.example.com'
      )

      element.remove()
      window.dispatchEvent(new Event('resize'))
      vi.advanceTimersByTime(100)
      expect(answer).toHaveBeenCalledTimes(1)
    })
  })
})
