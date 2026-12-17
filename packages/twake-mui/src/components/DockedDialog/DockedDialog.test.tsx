// @vitest-environment jsdom
import { DialogTitle, ThemeProvider } from '@mui/material'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within
} from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import DockedDialog, { DockedDialogProps } from './index.js'
import { theme } from '../../lib/theme.js'
import { SpaceOverlayProvider } from '../SpaceOverlay/SpaceOverlay.js'
import type { SpaceOverlay } from '../SpaceOverlay/connectSpaceOverlay.js'

// The layout and the clicks through the dock: test/browser/DockedDialog.test.tsx

afterEach(() => {
  cleanup()
  document.body.replaceChildren()
})

const setup = (props: Partial<DockedDialogProps> = {}): void => {
  render(
    <ThemeProvider theme={theme}>
      <button type="button">Page</button>
      <DockedDialog open aria-labelledby="title" {...props}>
        <DialogTitle id="title">Title</DialogTitle>
      </DockedDialog>
    </ThemeProvider>
  )
}

// An owner that opens the dialog and re-renders as the page is used, with an
// inline callback ref: a new ref on each of its renders
const Owner = (): React.ReactElement => {
  const [isOpen, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const dialog = React.useRef<HTMLDivElement | null>(null)

  return (
    <ThemeProvider theme={theme}>
      <button type="button" onClick={() => setOpen(true)}>
        Write
      </button>
      <input
        aria-label="Search"
        value={search}
        onChange={event => setSearch(event.target.value)}
      />
      <DockedDialog
        open={isOpen}
        aria-label="Composer"
        ref={node => {
          dialog.current = node
        }}
      >
        <button type="button" onClick={() => setOpen(false)}>
          Close
        </button>
      </DockedDialog>
    </ThemeProvider>
  )
}

const openFrom = (button: HTMLElement): void => {
  button.focus()
  fireEvent.click(button)
}

describe('DockedDialog', () => {
  it('is a non modal dialog named by its title', () => {
    setup()

    const dialog = screen.getByRole('dialog', { name: 'Title' })
    expect(dialog.getAttribute('aria-modal')).toBe('false')
  })

  it('leaves the page to assistive technologies', () => {
    setup()

    screen.getByRole('button', { name: 'Page' })
    expect(document.querySelector('[aria-hidden="true"]')).toBe(null)
  })

  it('moves the focus into the dialog when it opens', () => {
    setup()

    expect(document.activeElement).toBe(
      screen.getByRole('dialog', { name: 'Title' })
    )
  })

  it('leaves the focus to a child that took it', () => {
    render(
      <ThemeProvider theme={theme}>
        <DockedDialog open aria-label="Title">
          <input aria-label="To" autoFocus />
        </DockedDialog>
      </ThemeProvider>
    )

    expect(document.activeElement).toBe(
      screen.getByRole('textbox', { name: 'To' })
    )
  })

  it('moves the focus into the dialog on the overlay of TwakeSpace', () => {
    // A frame of its own, whose window has its own `HTMLElement`
    const frame = document.createElement('iframe')
    document.body.appendChild(frame)
    const overlayDocument = frame.contentDocument as Document
    const overlay: SpaceOverlay = {
      getStatus: () => 'connected',
      getBody: () => overlayDocument.body,
      subscribe: () => () => undefined
    }

    render(
      <ThemeProvider theme={theme}>
        <SpaceOverlayProvider overlay={overlay}>
          <DockedDialog open aria-label="Composer" />
        </SpaceOverlayProvider>
      </ThemeProvider>
    )

    expect(overlayDocument.activeElement).toBe(
      within(overlayDocument.body).getByRole('dialog', { name: 'Composer' })
    )
  })

  it('leaves the focus on the page while its owner re-renders', () => {
    render(<Owner />)
    openFrom(screen.getByRole('button', { name: 'Write' }))
    const search = screen.getByRole('textbox', { name: 'Search' })

    search.focus()
    fireEvent.change(search, { target: { value: 'Alice' } })

    expect(document.activeElement).toBe(search)
  })

  it('gives the focus back to its opener when it closes', () => {
    render(<Owner />)
    const write = screen.getByRole('button', { name: 'Write' })
    openFrom(write)

    const close = screen.getByRole('button', { name: 'Close' })
    close.focus()
    fireEvent.click(close)

    expect(screen.queryByRole('dialog')).toBe(null)
    expect(document.activeElement).toBe(write)
  })
})
