import {
  Button,
  DialogContent,
  DialogTitle,
  ThemeProvider
} from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import Dialog, { DialogProps } from '../../src/components/Dialog/index.js'
import DialogDragHandle from '../../src/components/Dialog/DialogDragHandle.js'
import { theme } from '../../src/lib/theme'

// Real Chromium and a real mouse: pointer capture, an iframe under the
// pointer, the layout of the paper

const Example = ({
  onClick,
  ...props
}: Partial<DialogProps> & { onClick?: () => void }): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <Dialog open aria-labelledby="title" {...props}>
      <DialogTitle id="title">
        <span>Title</span> <Button onClick={onClick}>Action</Button>
      </DialogTitle>
      <DialogDragHandle data-testid="handle">Handle</DialogDragHandle>
      <DialogContent>
        <p>Content</p>
        <iframe title="frame" srcDoc="<p>Frame</p>" width={300} height={200} />
      </DialogContent>
    </Dialog>
  </ThemeProvider>
)

const paper = (): HTMLElement => screen.getByRole('dialog')

const positionOf = (element: HTMLElement): { x: number; y: number } => {
  const { left, top } = element.getBoundingClientRect()
  return { x: left, y: top }
}

/** Presses `element` at its top left corner (+ 5px) and releases the mouse `by` further */
const drag = async (
  element: Element,
  by: { x: number; y: number }
): Promise<void> => {
  const start = { x: 5, y: 5 }
  await userEvent.dragAndDrop(element, element, {
    sourcePosition: start,
    targetPosition: { x: start.x + by.x, y: start.y + by.y },
    // The target point is over another element: no actionability check
    force: true,
    steps: 5
  })
}

beforeAll(async () => {
  await page.viewport(1280, 800)
})

afterEach(cleanup)

describe('a draggable Dialog', () => {
  it('moves by its title, by the distance of the pointer', async () => {
    render(<Example draggable />)
    const before = positionOf(paper())

    await drag(screen.getByText('Title'), { x: -100, y: 60 })

    const after = positionOf(paper())
    expect(after.x - before.x).toBeCloseTo(-100, 0)
    expect(after.y - before.y).toBeCloseTo(60, 0)
  })

  it('moves by a drag handle, also over an iframe', async () => {
    render(<Example draggable />)
    const before = positionOf(paper())
    const frame = screen.getByTitle('frame').getBoundingClientRect()
    const handle = screen.getByTestId('handle')
    const start = handle.getBoundingClientRect()
    // Released in the middle of the iframe, which takes the pointer events
    // without the capture of the handle
    const by = {
      x: frame.left + frame.width / 2 - start.left - 5,
      y: frame.top + frame.height / 2 - start.top - 5
    }

    await drag(handle, by)

    const after = positionOf(paper())
    expect(after.x - before.x).toBeCloseTo(by.x, 0)
    expect(after.y - before.y).toBeCloseTo(by.y, 0)

    // The release ended the drag: a move of the mouse leaves it in place
    await userEvent.hover(screen.getByText('Content'))
    expect(positionOf(paper())).toEqual(after)
  })

  it('stays inside the window', async () => {
    render(<Example draggable />)

    await drag(screen.getByText('Title'), { x: -2000, y: -2000 })

    expect(positionOf(paper())).toEqual({ x: 0, y: 0 })
  })

  it('does not move by its content', async () => {
    render(<Example draggable />)
    const before = positionOf(paper())

    await drag(screen.getByText('Content'), { x: 100, y: 60 })

    expect(positionOf(paper())).toEqual(before)
  })

  it('leaves the buttons of its title to their click', async () => {
    const onClick = vi.fn()
    render(<Example draggable onClick={onClick} />)
    const before = positionOf(paper())

    await drag(screen.getByRole('button', { name: 'Action' }), {
      x: 100,
      y: 60
    })
    expect(positionOf(paper())).toEqual(before)

    await userEvent.click(screen.getByRole('button', { name: 'Action' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('shows a move cursor on its title and handle', () => {
    render(<Example draggable />)

    expect(getComputedStyle(screen.getByText('Title')).cursor).toBe('move')
    expect(getComputedStyle(screen.getByTestId('handle')).cursor).toBe('move')
  })
})

describe('a Dialog that does not drag', () => {
  it('stays in place by default', async () => {
    render(<Example />)
    const before = positionOf(paper())

    await drag(screen.getByText('Title'), { x: 100, y: 60 })

    expect(positionOf(paper())).toEqual(before)
    expect(getComputedStyle(screen.getByText('Title')).cursor).not.toBe('move')
  })

  it('stays in place in full screen', async () => {
    render(<Example draggable fullScreen />)
    const before = positionOf(paper())

    await drag(screen.getByText('Title'), { x: 100, y: 60 })

    expect(positionOf(paper())).toEqual(before)
  })

  it('goes back to its place when it stops being draggable', async () => {
    const { rerender } = render(<Example draggable />)
    const before = positionOf(paper())
    await drag(screen.getByText('Title'), { x: 100, y: 60 })
    expect(positionOf(paper())).not.toEqual(before)

    rerender(<Example draggable={false} />)

    expect(positionOf(paper())).toEqual(before)
  })
})
