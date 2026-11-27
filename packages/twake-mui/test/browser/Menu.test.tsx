import {
  createTheme,
  MenuItem,
  PopoverActions,
  ThemeProvider
} from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React, { useRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import ListItemText from '../../src/components/ListItemText'
import Menu from '../../src/components/Menu'
import Popover from '../../src/components/Popover'
import { theme } from '../../src/lib/theme'

// Real Chromium: the paper must really grow for MUI to place it wrong

const MenuAtRightEdge = (): React.ReactElement => {
  const anchorRef = useRef<HTMLButtonElement>(null)
  return (
    <ThemeProvider theme={theme}>
      <button
        ref={anchorRef}
        type="button"
        style={{ position: 'fixed', top: 0, right: 0 }}
      >
        More
      </button>
      <Menu
        open
        anchorEl={(): HTMLButtonElement => anchorRef.current!}
        transitionDuration={0}
      >
        <MenuItem>
          <ListItemText primary="Archive" />
        </MenuItem>
      </Menu>
    </ThemeProvider>
  )
}

const PopoverAtRightEdge = (): React.ReactElement => {
  const anchorRef = useRef<HTMLButtonElement>(null)
  return (
    <ThemeProvider theme={theme}>
      <button
        ref={anchorRef}
        type="button"
        style={{ position: 'fixed', top: 0, right: 0 }}
      >
        More
      </button>
      <Popover
        open
        anchorEl={(): HTMLButtonElement => anchorRef.current!}
        transitionDuration={0}
      >
        Short
      </Popover>
    </ThemeProvider>
  )
}

describe('Menu', () => {
  afterEach(cleanup)

  it('stays on screen when its content grows after it opens', async () => {
    render(<MenuAtRightEdge />)
    // Written in the DOM, as a browser translating the page does: React does
    // not render again, so nothing tells MUI to place the menu again
    ;(await screen.findByText('Archive')).textContent =
      'A label that a translated page makes much longer than it was'

    const paper = screen.getByRole('menu').parentElement!
    await expect
      .poll(() => paper.getBoundingClientRect().right)
      .toBeLessThanOrEqual(window.innerWidth - 16)
  })

  it('raises no ResizeObserver loop error when a text that wraps grows', async () => {
    const errors: string[] = []
    const handleError = (event: ErrorEvent): void => {
      errors.push(event.message)
    }
    window.addEventListener('error', handleError)
    render(<PopoverAtRightEdge />)
    const paper = await screen.findByText('Short')
    paper.textContent =
      'A text that a translated page makes long enough to wrap on several lines'

    await expect
      .poll(() => paper.getBoundingClientRect().right)
      .toBeLessThanOrEqual(window.innerWidth - 16)
    window.removeEventListener('error', handleError)
    expect(errors).toEqual([])
  })

  it('runs the cleanup that a ref of the paper returns', () => {
    const calls: string[] = []
    const paperRef = (paper: HTMLElement | null): (() => void) => {
      calls.push(paper === null ? 'null' : 'attached')
      return () => {
        calls.push('cleanup')
      }
    }
    const { unmount } = render(
      <Menu
        open
        anchorEl={document.body}
        slotProps={{ paper: { ref: paperRef } }}
      >
        <MenuItem>Archive</MenuItem>
      </Menu>
    )
    unmount()

    expect(calls).toEqual(['attached', 'cleanup'])
  })

  it('hands the paper to the ref of the theme defaults', () => {
    // Functions: createTheme clones plain objects, ref objects included
    let paper: HTMLElement | null = null
    let actions: PopoverActions | null = null
    const paperRef = (element: HTMLElement | null): void => {
      paper = element
    }
    const action = (value: PopoverActions | null): void => {
      actions = value
    }
    const themed = createTheme(theme, {
      components: {
        MuiMenu: {
          defaultProps: { action, slotProps: { paper: { ref: paperRef } } }
        }
      }
    })
    render(
      <ThemeProvider theme={themed}>
        <Menu open anchorEl={document.body}>
          <MenuItem>Archive</MenuItem>
        </Menu>
      </ThemeProvider>
    )

    expect(paper).not.toBeNull()
    expect(actions).not.toBeNull()
  })

  it('moves the paper to the new ref when the ref of the paper changes', () => {
    const first = React.createRef<HTMLElement>()
    const second = React.createRef<HTMLElement>()
    const ui = (ref: React.Ref<HTMLElement>): React.ReactElement => (
      <Menu open anchorEl={document.body} slotProps={{ paper: { ref } }}>
        <MenuItem>Archive</MenuItem>
      </Menu>
    )
    const { rerender } = render(ui(first))
    rerender(ui(second))

    expect(first.current).toBeNull()
    expect(second.current).not.toBeNull()
  })

  it('stays on screen when only the padding of a fixed size paper grows', async () => {
    render(
      <ThemeProvider theme={theme}>
        <Popover
          open
          anchorReference="anchorPosition"
          anchorPosition={{ top: 0, left: window.innerWidth }}
          transitionDuration={0}
          slotProps={{
            paper: {
              'data-testid': 'paper',
              style: { boxSizing: 'content-box', width: 100, height: 50 }
            } as object
          }}
        >
          Short
        </Popover>
      </ThemeProvider>
    )
    const paper = await screen.findByTestId('paper')
    paper.style.padding = '0 200px'

    await expect
      .poll(() => paper.getBoundingClientRect().right)
      .toBeLessThanOrEqual(window.innerWidth - 16)
  })

  it('attaches the new ref of the paper once the DOM is updated', () => {
    const seen: Array<string | null> = []
    const ui = (
      id: string,
      ref: React.Ref<HTMLElement>
    ): React.ReactElement => (
      <Menu
        open
        anchorEl={document.body}
        slotProps={{ paper: { id, ref } as object }}
      >
        <MenuItem>Archive</MenuItem>
      </Menu>
    )
    const readId = (paper: HTMLElement | null): void => {
      if (paper !== null) seen.push(paper.id)
    }
    const { rerender } = render(ui('old', () => undefined))
    rerender(ui('new', readId))

    expect(seen).toEqual(['new'])
  })
})
