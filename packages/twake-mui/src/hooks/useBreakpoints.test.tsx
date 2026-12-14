// @vitest-environment jsdom
import { createTheme, Theme, ThemeProvider } from '@mui/material'
import { act, cleanup, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { BreakpointsProvider, useBreakpoints, useMediaQuery } from '../index.js'

interface FakeList {
  media: string
  matches: boolean
  listeners: Set<() => void>
}

const installMatchMedia = (): {
  lists: FakeList[]
  addListener: ReturnType<typeof vi.fn>
  removeListener: ReturnType<typeof vi.fn>
} => {
  const lists: FakeList[] = []
  const addListener = vi.fn()
  const removeListener = vi.fn()
  const matchMedia = (media: string): MediaQueryList => {
    const list: FakeList = { media, matches: false, listeners: new Set() }
    lists.push(list)
    return {
      media,
      get matches() {
        return list.matches
      },
      addEventListener: (_type: string, listener: () => void) => {
        addListener()
        list.listeners.add(listener)
      },
      removeEventListener: (_type: string, listener: () => void) => {
        removeListener()
        list.listeners.delete(listener)
      }
    } as unknown as MediaQueryList
  }
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMedia
  })
  return { lists, addListener, removeListener }
}

const Probe = ({ index }: { index: number }): React.ReactElement => {
  const { isMobile } = useBreakpoints()
  return <span data-testid={`probe-${index}`}>{String(isMobile)}</span>
}

const PROBES = 50

const probes = (): React.ReactElement[] =>
  Array.from({ length: PROBES }, (_, index) => (
    <Probe key={index} index={index} />
  ))

const turnMobile = (lists: FakeList[]): void => {
  const mobile = lists.find(list => list.media.includes('max-width'))
  if (mobile === undefined) throw new Error('no max-width query')
  act(() => {
    mobile.matches = true
    mobile.listeners.forEach(listener => listener())
  })
}

describe('useBreakpoints', () => {
  afterEach(() => {
    cleanup()
    Reflect.deleteProperty(window, 'matchMedia')
  })

  it('shares one matchMedia list and one listener per breakpoint between its callers', () => {
    const { lists, addListener, removeListener } = installMatchMedia()

    const { unmount } = render(<>{probes()}</>)

    expect(lists).toHaveLength(4)
    expect(addListener).toHaveBeenCalledTimes(4)
    turnMobile(lists)
    expect(screen.getAllByText('true')).toHaveLength(PROBES)
    unmount()
    expect(removeListener).toHaveBeenCalledTimes(4)
  })

  it('reads the breakpoints of the closest BreakpointsProvider, not the lists', () => {
    const { lists, addListener } = installMatchMedia()
    let showAll = (): void => undefined
    const Grow = (): React.ReactElement => {
      const [all, setAll] = useState(false)
      showAll = () => setAll(true)
      return <>{all ? probes() : probes().slice(0, 1)}</>
    }
    render(
      <BreakpointsProvider>
        <Grow />
      </BreakpointsProvider>
    )
    // The list changes without telling: only a caller reading it sees it
    lists[0].matches = true

    act(() => showAll())

    expect(addListener).toHaveBeenCalledTimes(4)
    expect(screen.getAllByText('false')).toHaveLength(PROBES)
  })

  it('shares the list of a query between useMediaQuery and useBreakpoints callers', () => {
    const { lists, addListener } = installMatchMedia()
    const Query = ({ index }: { index: number }): React.ReactElement => {
      const isMobile = useMediaQuery((theme: Theme) =>
        theme.breakpoints.down('md')
      )
      const isNarrow = useMediaQuery('(max-width: 600px)')
      return (
        <span data-testid={`query-${index}`}>
          {String(isMobile)} {String(isNarrow)}
        </span>
      )
    }

    render(
      <>
        {probes()}
        {Array.from({ length: PROBES }, (_, index) => (
          <Query key={index} index={index} />
        ))}
      </>
    )

    expect(lists.map(list => list.media)).toContain('(max-width: 600px)')
    expect(lists).toHaveLength(5)
    expect(addListener).toHaveBeenCalledTimes(5)
    turnMobile(lists)
    expect(screen.getAllByText('true false')).toHaveLength(PROBES)
  })

  it('matches nothing without matchMedia, with or without a provider', () => {
    render(
      <>
        <Probe index={0} />
        <BreakpointsProvider>
          <Probe index={1} />
        </BreakpointsProvider>
      </>
    )

    expect(screen.getAllByText('false')).toHaveLength(2)
  })

  it('releases a query with its last listener', () => {
    const { lists } = installMatchMedia()
    const Width = ({ width }: { width: number }): React.ReactElement => (
      <span>{String(useMediaQuery(`(min-width: ${width}px)`))}</span>
    )

    const first = render(<Width width={1} />)
    first.unmount()
    render(<Width width={1} />)

    expect(lists).toHaveLength(2)
  })

  it('reads the answer of matchMedia again once a query was released', () => {
    let answer = false
    const matchMedia = vi.fn(
      () =>
        ({
          matches: answer,
          addEventListener: () => undefined,
          removeEventListener: () => undefined
        }) as unknown as MediaQueryList
    )
    window.matchMedia = matchMedia
    const Query = (): React.ReactElement => (
      <span>{String(useMediaQuery('(min-width: 1px)'))}</span>
    )
    render(<Query />).unmount()
    answer = true

    render(<Query />)

    expect(screen.getByText('true')).toBeTruthy()
  })

  it('keeps defaultMatches, not ssrMatchMedia, when there is no list', () => {
    const theme = createTheme({
      components: {
        MuiUseMediaQuery: {
          defaultProps: { ssrMatchMedia: () => ({ matches: true }) }
        }
      }
    })
    const Query = (): React.ReactElement => (
      <span>{String(useMediaQuery('(min-width: 1px)'))}</span>
    )

    render(
      <ThemeProvider theme={theme}>
        <Query />
      </ThemeProvider>
    )

    expect(screen.getByText('false')).toBeTruthy()
  })

  it('keeps the theme matchMedia when the option is undefined', () => {
    installMatchMedia()
    const themed = vi.fn(
      () =>
        ({
          matches: true,
          addEventListener: () => undefined,
          removeEventListener: () => undefined
        }) as unknown as MediaQueryList
    )
    const theme = createTheme({
      components: {
        MuiUseMediaQuery: { defaultProps: { matchMedia: themed } }
      }
    })
    const Query = (): React.ReactElement => (
      <span>
        {String(useMediaQuery('(min-width: 1px)', { matchMedia: undefined }))}
      </span>
    )

    render(
      <ThemeProvider theme={theme}>
        <Query />
      </ThemeProvider>
    )

    expect(themed).toHaveBeenCalledWith('(min-width: 1px)')
  })
})
