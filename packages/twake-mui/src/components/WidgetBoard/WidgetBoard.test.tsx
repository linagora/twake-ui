// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { I18n } from 'twake-i18n'

import WidgetBoard from './index.js'
import { theme } from '../../lib/theme.js'
import Widget from '../Widget/index.js'

const onOrderChange = vi.fn()

const Board = (): React.ReactElement => {
  const [order, setOrder] = useState(['a', 'b', 'c'])
  const [moving, setMoving] = useState(false)

  return (
    <>
      <button onClick={() => setMoving(true)}>Move</button>
      <WidgetBoard
        order={order}
        moving={moving}
        onMovingChange={setMoving}
        onOrderChange={newOrder => {
          setOrder(newOrder)
          onOrderChange(newOrder)
        }}
        renderWidget={id => (
          <Widget title={id} onRemove={vi.fn()}>
            {`content ${id}`}
          </Widget>
        )}
      />
    </>
  )
}

const getWidget = (id: string): HTMLElement =>
  screen.getByText(`content ${id}`).closest('section') as HTMLElement

const isMoving = (id: string): boolean =>
  screen.getByText(`content ${id}`).closest('[inert]') !== null

const enterMoveMode = (): void => {
  fireEvent.click(screen.getByRole('button', { name: 'Move' }))
}

const press = (id: string, x: number, y: number): void => {
  fireEvent.pointerDown(getWidget(id), { button: 0, clientX: x, clientY: y })
}

const drag = (id: string, x: number, y: number): void => {
  fireEvent.pointerMove(getWidget(id), { clientX: x, clientY: y })
}

// Three widgets of one column and 200px, side by side
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(247)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(200)
  render(
    <ThemeProvider theme={theme}>
      <I18n lang="en" dictRequire={() => ({})}>
        <Board />
      </I18n>
    </ThemeProvider>
  )
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  onOrderChange.mockReset()
})

describe('WidgetBoard', () => {
  it('moves all its widgets together', () => {
    enterMoveMode()
    expect(['a', 'b', 'c'].map(isMoving)).toEqual([true, true, true])

    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(['a', 'b', 'c'].map(isMoving)).toEqual([false, false, false])
  })

  it('gives the new order once a widget is dropped on another one', () => {
    enterMoveMode()
    press('a', 100, 100)
    drag('a', 300, 100)
    drag('a', 600, 100)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(onOrderChange).not.toHaveBeenCalled()

    fireEvent.pointerUp(getWidget('a'))
    expect(onOrderChange).toHaveBeenCalledExactlyOnceWith(['b', 'c', 'a'])
    expect(isMoving('a')).toBe(true)
  })

  it('drops a widget last when it is dragged under the others', () => {
    enterMoveMode()
    press('b', 300, 100)
    drag('b', 300, 400)
    fireEvent.pointerUp(getWidget('b'))

    expect(onOrderChange).toHaveBeenCalledExactlyOnceWith(['a', 'c', 'b'])
  })

  it('only drags in move mode, and not from the buttons', () => {
    press('a', 100, 100)
    drag('a', 600, 100)
    fireEvent.pointerUp(getWidget('a'))

    enterMoveMode()
    const [remove] = screen.getAllByRole('button', { name: 'Remove' })
    fireEvent.pointerDown(remove, { button: 0, clientX: 0, clientY: 0 })
    drag('a', 600, 100)
    fireEvent.pointerUp(getWidget('a'))

    expect(onOrderChange).not.toHaveBeenCalled()
  })
})
