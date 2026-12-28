import { ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React, { useRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cdp, userEvent } from 'vitest/browser'

import { Plus } from '@linagora/twake-icons'

import ExtendableFab from '../../src/components/ExtendableFab'
import { theme } from '../../src/lib/theme'

// Real Chromium: a real wheel and scroll, and the label animation frame by frame

const DELAY = 100

const List = ({ delay = DELAY }: { delay?: number }): React.ReactElement => {
  const listRef = useRef<HTMLDivElement>(null)
  return (
    <ThemeProvider theme={theme}>
      <div
        ref={listRef}
        data-testid="list"
        style={{ height: 200, overflowY: 'auto' }}
      >
        <div style={{ height: 2000 }} />
      </div>
      <ExtendableFab
        label="Create"
        icon={Plus}
        follow={listRef}
        scrollOptions={{ delay }}
      />
    </ThemeProvider>
  )
}

const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms))

/**
 * Time in ms before the Fab unfolds while it is measured. Under load, a turn of
 * the wheel or a frame can take 100 ms: the button then started to unfold
 * between two turns, or was never a square on a frame of the test
 */
const MEASURED_DELAY = 1000

/**
 * Widths of the button on each frame while it unfolds after a scroll, from the
 * first square one, again if a later scroll folds the button
 */
const widthsAfterScroll = async (): Promise<{
  folded: number
  frames: number[]
}> => {
  render(<List delay={MEASURED_DELAY} />)
  const button = screen.getByRole('button', { name: 'Create' })

  // Turns of the wheel until the button is a square
  const list = screen.getByTestId('list')
  const isSquare = (): boolean => {
    const { width, height } = button.getBoundingClientRect()
    return width === height
  }
  for (let step = 0; step < 120 && !isSquare(); step += 1) {
    await userEvent.wheel(list, { delta: { y: 10 } })
  }
  expect(isSquare()).toBe(true)
  const folded = button.getBoundingClientRect().width

  let frames: number[] = []
  let start: number | null = null
  const restart = (): void => {
    frames = []
    start = null
  }
  list.addEventListener('scroll', restart)
  const timeout = performance.now() + 5000
  while (start === null || performance.now() < start + MEASURED_DELAY + 600) {
    expect(performance.now()).toBeLessThan(timeout)
    await new Promise(requestAnimationFrame)
    if (start === null && isSquare()) start = performance.now()
    if (start !== null) frames.push(button.getBoundingClientRect().width)
  }
  list.removeEventListener('scroll', restart)
  return { folded, frames }
}

const emulateReducedMotion = async (
  value: 'reduce' | 'no-preference'
): Promise<void> => {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value }]
  })
}

/** The left button of the mouse, at a point of an element of the test frame */
const mouse = async (
  type: 'mousePressed' | 'mouseMoved' | 'mouseReleased',
  element: Element,
  { x, y }: { x: number; y: number }
): Promise<void> => {
  // CDP counts from the page around the frame of the test, which it may scale
  const frame = (window.frameElement as Element).getBoundingClientRect()
  const scale = frame.width / window.innerWidth
  const box = element.getBoundingClientRect()
  await cdp().send('Input.dispatchMouseEvent', {
    type,
    x: frame.left + (box.left + x) * scale,
    y: frame.top + (box.top + y) * scale,
    button: 'left',
    buttons: type === 'mouseReleased' ? 0 : 1,
    clickCount: 1
  })
}

afterEach(async () => {
  cleanup()
  await emulateReducedMotion('no-preference')
})

describe('ExtendableFab', () => {
  it('folds while the scrollbar of its list is dragged', async () => {
    render(<List delay={5000} />)
    const button = screen.getByRole('button', { name: 'Create' })
    const list = screen.getByTestId('list')
    const { width } = list.getBoundingClientRect()
    // The scrollbar takes the room between the client width and the box; its
    // thumb starts under the arrow at its top
    const thumb = { x: (width + list.clientWidth) / 2, y: 24 }
    expect(width - list.clientWidth).toBeGreaterThan(0)

    // The thumb stays held until the button folds: released at once, as by
    // dragAndDrop, the pointer can be up before the browser sends the scroll
    // event, and the Fab then takes it for a list that scrolls itself
    const target = { x: thumb.x, y: 150 }
    await mouse('mousePressed', list, thumb)
    try {
      await mouse('mouseMoved', list, target)
      await expect
        .poll(() => {
          const { width, height } = button.getBoundingClientRect()
          return width - height
        })
        .toBe(0)
    } finally {
      await mouse('mouseReleased', list, target)
    }

    expect(list.scrollTop).toBeGreaterThan(0)
  })

  it('keeps the icon apart from the label in a right-to-left page', () => {
    render(
      <div dir="rtl">
        <List />
      </div>
    )
    const icon = screen
      .getByRole('button', { name: 'Create' })
      .querySelector('svg') as SVGElement
    const text = screen.getByText('Create')

    expect(
      icon.getBoundingClientRect().left - text.getBoundingClientRect().right
    ).toBeGreaterThanOrEqual(8)
  })

  it('stays extended when the list scrolls itself, as a list restoring its position does', async () => {
    render(<List />)
    const button = screen.getByRole('button', { name: 'Create' })
    const list = screen.getByTestId('list')
    const { width } = button.getBoundingClientRect()

    for (let step = 1; step <= 10; step += 1) {
      list.scrollTop = step * 50
      await new Promise(requestAnimationFrame)
    }
    await sleep(DELAY)

    expect(list.scrollTop).toBe(500)
    expect(button.getBoundingClientRect().width).toBe(width)
  })

  it('folds to a square while its list scrolls, then grows back step by step', async () => {
    const { folded, frames } = await widthsAfterScroll()
    const unfolded = frames[frames.length - 1]
    const between = frames.filter(width => width > folded && width < unfolded)

    expect(unfolded).toBeGreaterThan(folded + 20)
    expect(between.length).toBeGreaterThanOrEqual(3)
    // The label itself slides, not only its margin
    const quarter = (unfolded - folded) / 4
    expect(between).toContainEqual(
      expect.toSatisfy<number>(
        width => width > folded + quarter && width < unfolded - quarter
      )
    )
    for (let index = 1; index < frames.length; index += 1)
      expect(frames[index]).toBeGreaterThanOrEqual(frames[index - 1])
  })

  it('unfolds at once when the system asks for less motion', async () => {
    await emulateReducedMotion('reduce')
    const { folded, frames } = await widthsAfterScroll()
    const unfolded = frames[frames.length - 1]

    expect(unfolded).toBeGreaterThan(folded + 20)
    expect(frames.filter(width => width > folded && width < unfolded)).toEqual(
      []
    )
  })
})
