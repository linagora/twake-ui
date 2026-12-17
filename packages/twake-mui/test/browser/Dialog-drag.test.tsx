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
  extraHeight = 0,
  ...props
}: Partial<DialogProps> & {
  onClick?: () => void
  /** Grows the content by this many pixels */
  extraHeight?: number
}): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <Dialog open aria-labelledby="title" {...props}>
      <DialogTitle id="title">
        <span>Title</span> <Button onClick={onClick}>Action</Button>
      </DialogTitle>
      <DialogDragHandle data-testid="handle">Handle</DialogDragHandle>
      <DialogContent>
        <p>Content</p>
        <iframe title="frame" srcDoc="<p>Frame</p>" width={300} height={200} />
        <div style={{ height: extraHeight }} />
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

  it('leaves the arrow keys to its fields', async () => {
    render(<Example draggable />)
    const before = positionOf(paper())

    screen.getByRole('button', { name: 'Action' }).focus()
    await userEvent.keyboard('{ArrowRight}{ArrowDown}')

    expect(positionOf(paper())).toEqual(before)
  })

  it('calls the pointer callbacks of its paper', async () => {
    const callbacks = {
      onPointerDown: vi.fn(),
      onPointerMove: vi.fn(),
      onPointerUp: vi.fn(),
      onLostPointerCapture: vi.fn()
    }
    render(<Example draggable slotProps={{ paper: callbacks }} />)
    const before = positionOf(paper())

    await drag(screen.getByText('Title'), { x: 100, y: 60 })

    expect(positionOf(paper())).not.toEqual(before)
    Object.values(callbacks).forEach(callback => {
      expect(callback).toHaveBeenCalled()
    })
  })

  it('adds to the transform of its paper', async () => {
    const slotProps = { paper: { style: { transform: 'translateX(40px)' } } }
    const { rerender } = render(<Example draggable slotProps={slotProps} />)
    const before = positionOf(paper())

    await drag(screen.getByText('Title'), { x: -100, y: 60 })
    expect(positionOf(paper()).x - before.x).toBeCloseTo(-100, 0)

    rerender(<Example slotProps={slotProps} />)
    expect(positionOf(paper())).toEqual(before)
  })

  it('moves with a transform of none', async () => {
    render(
      <Example
        draggable
        slotProps={{ paper: { style: { transform: 'none' } } }}
      />
    )
    const before = positionOf(paper())

    await drag(screen.getByText('Title'), { x: -100, y: 60 })

    expect(positionOf(paper()).x - before.x).toBeCloseTo(-100, 0)
  })

  it('stays where it was moved when its transform changes', async () => {
    const withTransform = (transform: string): Partial<DialogProps> => ({
      slotProps: { paper: { style: { transform } } }
    })
    const { rerender } = render(
      <Example draggable {...withTransform('translateX(0px)')} />
    )
    const before = positionOf(paper())
    await drag(screen.getByText('Title'), { x: -100, y: 60 })

    rerender(<Example draggable {...withTransform('translateX(40px)')} />)

    expect(positionOf(paper()).x - before.x).toBeCloseTo(-60, 0)
    expect(positionOf(paper()).y - before.y).toBeCloseTo(60, 0)
  })

  it('starts from its place after a drag ended while it could not move', async () => {
    const { rerender } = render(<Example draggable />)
    const before = positionOf(paper())
    const title = screen.getByText('Title')
    const { left, top } = title.getBoundingClientRect()
    const press = (type: string, x: number, y: number): void => {
      title.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
          button: 0,
          buttons: type === 'pointerup' ? 0 : 1,
          clientX: left + x,
          clientY: top + y
        })
      )
    }
    press('pointerdown', 5, 5)
    press('pointermove', 105, 65)
    expect(positionOf(paper()).x - before.x).toBeCloseTo(100, 0)

    rerender(<Example draggable={false} />)
    press('pointerup', 105, 65)
    rerender(<Example draggable />)
    // No button pressed: a move of the mouse leaves it in place
    await userEvent.hover(screen.getByText('Content'))
    expect(positionOf(paper())).toEqual(before)
    await drag(screen.getByText('Title'), { x: 10, y: 0 })

    expect(positionOf(paper()).x - before.x).toBeCloseTo(10, 0)
    expect(positionOf(paper()).y).toBeCloseTo(before.y, 0)
  })

  it('moves in the document of another frame, inside its window', async () => {
    const frame = document.createElement('iframe')
    frame.title = 'overlay'
    frame.style.cssText =
      'position: fixed; top: 0; left: 0; width: 800px; height: 600px; border: 0'
    document.body.append(frame)
    const overlay = frame.contentDocument as Document
    render(<Example draggable size="small" container={overlay.body} />)
    document.querySelectorAll('style').forEach(style => {
      overlay.head.append(style.cloneNode(true))
    })
    const title = page
      .frameLocator(page.getByTitle('overlay'))
      .getByText('Title')
    const overlayPaper = overlay.querySelector(
      '.MuiDialog-paper'
    ) as HTMLElement
    const before = positionOf(overlayPaper)

    await userEvent.dragAndDrop(title, title, {
      sourcePosition: { x: 5, y: 5 },
      targetPosition: { x: 1000, y: 5 },
      force: true,
      steps: 5
    })

    const { left, right } = overlayPaper.getBoundingClientRect()
    frame.remove()
    expect(left).toBeGreaterThan(before.x)
    expect(right).toBeCloseTo(800, 0)
  })

  it('stays inside the window when it grows, where it was moved', async () => {
    const { rerender } = render(<Example draggable />)
    await drag(screen.getByText('Title'), { x: 200, y: 2000 })
    const moved = paper().getBoundingClientRect()
    expect(moved.bottom).toBeCloseTo(800, 0)

    rerender(<Example draggable extraHeight={200} />)

    await expect
      .poll(() => paper().getBoundingClientRect().bottom)
      .toBeCloseTo(800, 0)
    expect(paper().getBoundingClientRect().height).toBeGreaterThan(moved.height)
    expect(paper().getBoundingClientRect().left).toBeCloseTo(moved.left, 0)
  })

  it('keeps its move when it grows inside the window', async () => {
    const { rerender } = render(<Example draggable />)
    await drag(screen.getByText('Title'), { x: -100, y: 0 })
    const { transform } = paper().style
    const { left } = paper().getBoundingClientRect()

    rerender(<Example draggable extraHeight={50} />)
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )

    expect(paper().style.transform).toBe(transform)
    expect(paper().getBoundingClientRect().left).toBeCloseTo(left, 0)
  })

  it('stays inside the window when the window gets smaller', async () => {
    render(<Example draggable />)
    await drag(screen.getByText('Title'), { x: 2000, y: 0 })
    const { top } = paper().getBoundingClientRect()

    await page.viewport(1000, 800)
    try {
      await expect
        .poll(() => paper().getBoundingClientRect().right)
        .toBeCloseTo(1000, 0)
      expect(paper().getBoundingClientRect().top).toBeCloseTo(top, 0)
    } finally {
      await page.viewport(1280, 800)
    }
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

  it('keeps the transform of its paper', () => {
    render(
      <Example
        slotProps={{ paper: { style: { transform: 'translateX(40px)' } } }}
      />
    )

    expect(paper().style.transform).toBe('translateX(40px)')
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
