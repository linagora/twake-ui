// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor
} from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { I18n } from 'twake-i18n'

import Widget, {
  WidgetManageOption,
  WidgetMoveOption,
  WidgetOption,
  WidgetProps,
  WidgetRemoveOption
} from './index.js'
import { theme } from '../../lib/theme.js'

afterEach(cleanup)

const Providers = ({
  children
}: {
  children: React.ReactNode
}): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <I18n lang="en" dictRequire={() => ({})}>
      {children}
    </I18n>
  </ThemeProvider>
)

const setup = (props: Partial<WidgetProps> = {}): void => {
  render(
    <Providers>
      <Widget
        title="Events"
        options={[
          <WidgetMoveOption key="move" />,
          <WidgetRemoveOption key="remove" />
        ]}
        {...props}
      >
        content
      </Widget>
    </Providers>
  )
}

const select = (name: string): void => {
  fireEvent.click(screen.getAllByRole('button', { name: 'More' })[0])
  fireEvent.click(screen.getByRole('menuitem', { name }))
}

const isMoving = (text = 'content'): boolean =>
  screen.getByText(text).closest('[inert]') !== null

describe('Widget', () => {
  it('shows the action of the app before the menu', () => {
    const onClick = vi.fn()
    setup({ action: <button onClick={onClick}>Refresh</button> })

    const buttons = screen.getAllByRole('button')
    expect(buttons.map(b => b.textContent || b.ariaLabel)).toEqual([
      'Refresh',
      'More'
    ])
    fireEvent.click(buttons[0])
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('has no menu without options', () => {
    setup({ options: undefined })

    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
  })

  it('shows the options of the app, in their order', () => {
    const onManage = vi.fn()
    const onRefresh = vi.fn()
    setup({
      options: (
        <>
          <WidgetOption onClick={onRefresh}>Refresh</WidgetOption>
          <>
            <WidgetManageOption onClick={onManage} />
            <WidgetMoveOption>Move or resize</WidgetMoveOption>
          </>
          {/* Hidden, as the widget has no `onRemove` */}
          <WidgetRemoveOption />
        </>
      )
    })

    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    const items = screen.getAllByRole('menuitem')
    expect(items.map(item => item.textContent)).toEqual([
      'Refresh',
      'Manage',
      'Move or resize'
    ])
    expect(document.activeElement).toBe(items[0])
    fireEvent.click(items[0])
    expect(onRefresh).toHaveBeenCalledOnce()

    select('Manage')
    expect(onManage).toHaveBeenCalledOnce()
  })

  it('closes the menu when an option is chosen', async () => {
    setup({ options: <WidgetOption>Refresh</WidgetOption> })

    select('Refresh')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  })

  it('leaves move mode on Escape and on a press outside', () => {
    const onMovingChange = vi.fn()
    setup({ onMovingChange })

    select('Move')
    expect(isMoving()).toBe(true)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(isMoving()).toBe(false)

    select('Move')
    fireEvent.pointerDown(document.body)
    expect(isMoving()).toBe(false)
    expect(onMovingChange.mock.calls).toEqual([
      [true],
      [false],
      [true],
      [false]
    ])
  })

  it('removes only once confirmed', async () => {
    const onRemove = vi.fn()
    setup({ onRemove })

    select('Remove')
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onRemove).not.toHaveBeenCalled()

    select('Remove')
    await screen.findByRole('dialog')
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('keeps a board in move mode while one widget asks to confirm', async () => {
    const Board = (): React.ReactElement => {
      const [moving, setMoving] = useState(true)
      return (
        <>
          {['one', 'two'].map(text => (
            <Widget
              key={text}
              title={text}
              moving={moving}
              onMovingChange={setMoving}
              onRemove={vi.fn()}
            >
              {`${text} content`}
            </Widget>
          ))}
        </>
      )
    }
    render(
      <Providers>
        <Board />
      </Providers>
    )

    const [remove] = screen.getAllByRole('button', { name: 'Remove' })
    fireEvent.pointerDown(remove)
    fireEvent.click(remove)
    const dialog = await screen.findByRole('dialog')
    fireEvent.pointerDown(dialog)
    fireEvent.keyDown(dialog, { key: 'Escape' })

    expect(isMoving('one content')).toBe(true)
    expect(isMoving('two content')).toBe(true)
  })

  it('is resized from its corner, step by step', () => {
    const onSizeChange = vi.fn()
    const onResizeEnd = vi.fn()
    const { container } = render(
      <Providers>
        <Widget title="Events" moving {...{ onSizeChange, onResizeEnd }} />
      </Providers>
    )
    const root = container.querySelector('section') as HTMLElement
    Object.defineProperty(root, 'offsetWidth', { value: 247 })
    Object.defineProperty(root, 'offsetHeight', { value: 240 })
    const corner = root.querySelector('section > span') as HTMLElement

    fireEvent.pointerDown(corner, { button: 0, clientX: 0, clientY: 0 })
    fireEvent.pointerMove(corner, { clientX: 5, clientY: 5 })
    expect(onSizeChange).not.toHaveBeenCalled()
    fireEvent.pointerMove(corner, { clientX: 260, clientY: 50 })
    fireEvent.pointerMove(corner, { clientX: 262, clientY: 51 })
    fireEvent.pointerUp(corner)

    expect(onSizeChange).toHaveBeenCalledOnce()
    expect(onResizeEnd).toHaveBeenCalledWith({ span: 2, height: 288 })
    expect(root.style.width).toBe('513px')
    expect(root.style.minHeight).toBe('288px')
  })

  it('is never resized shorter than its content', () => {
    const onResizeEnd = vi.fn()
    const { container } = render(
      <Providers>
        <Widget title="Events" moving onResizeEnd={onResizeEnd} />
      </Providers>
    )
    const root = container.querySelector('section') as HTMLElement
    const inner = root.firstElementChild as HTMLElement
    Object.defineProperty(root, 'offsetWidth', { value: 513 })
    Object.defineProperty(root, 'offsetHeight', { value: 400 })
    // Taller once it wraps in one column
    Object.defineProperty(inner, 'offsetHeight', {
      get: () => (inner.style.width === '247px' ? 310 : 200)
    })
    const corner = root.querySelector('section > span') as HTMLElement

    fireEvent.pointerDown(corner, { button: 0, clientX: 0, clientY: 0 })
    fireEvent.pointerMove(corner, { clientX: -266, clientY: -900 })
    fireEvent.pointerUp(corner)

    expect(onResizeEnd).toHaveBeenCalledWith({ span: 1, height: 310 })
    expect(inner.style.width).toBe('')
  })
})
