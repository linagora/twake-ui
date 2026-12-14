import { Dialog, DialogTitle, ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import DockedDialog, {
  DockedDialogProps
} from '../../src/components/DockedDialog/index.js'
import { theme } from '../../src/lib/theme'

// Real Chromium: clicks through the dock, its stacking, its portal, a real drag

const Example = ({
  onPageClick,
  modal = false,
  ...props
}: Partial<DockedDialogProps> & {
  onPageClick?: () => void
  modal?: boolean
}): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <button type="button" onClick={onPageClick}>
      Page
    </button>
    <DockedDialog open aria-labelledby="title" {...props}>
      <DialogTitle id="title">Title</DialogTitle>
      <p>Content</p>
    </DockedDialog>
    <Dialog open={modal} aria-label="Modal">
      <p>Modal</p>
    </Dialog>
  </ThemeProvider>
)

const docked = (): HTMLElement =>
  // Hidden from assistive technologies while a modal is open
  screen.getByRole('dialog', { name: 'Title', hidden: true })

beforeAll(async () => {
  await page.viewport(1280, 800)
})

afterEach(cleanup)

describe('DockedDialog', () => {
  it('leaves the page under it clickable', async () => {
    const onPageClick = vi.fn()
    render(<Example onPageClick={onPageClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'Page' }))

    expect(onPageClick).toHaveBeenCalledTimes(1)
  })

  it('lies under the modals of the app', () => {
    render(<Example modal />)

    const { left, top, width, height } = docked().getBoundingClientRect()
    const onTop = document.elementFromPoint(left + width / 2, top + height / 2)
    expect(docked().contains(onTop)).toBe(false)
  })

  it('docks at the bottom right of the window under a transformed parent', () => {
    render(
      <div style={{ transform: 'translateX(0)', width: 200, height: 200 }}>
        <Example />
      </div>
    )

    const { right, bottom } = docked().getBoundingClientRect()
    expect(window.innerWidth - right).toBeCloseTo(16, 0)
    expect(window.innerHeight - bottom).toBeCloseTo(16, 0)
  })

  it('moves by its title when draggable', async () => {
    render(<Example draggable />)
    const before = docked().getBoundingClientRect()
    const title = screen.getByText('Title')

    await userEvent.dragAndDrop(title, title, {
      sourcePosition: { x: 5, y: 5 },
      targetPosition: { x: -95, y: -55 },
      force: true,
      steps: 5
    })

    const after = docked().getBoundingClientRect()
    expect(after.left - before.left).toBeCloseTo(-100, 0)
    expect(after.top - before.top).toBeCloseTo(-60, 0)
  })
})
