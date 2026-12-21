// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { I18n } from 'twake-i18n'

import PersonalizeDialog, {
  PersonalizeDialogProps,
  PersonalizeStep
} from './index.js'
import { theme } from '../../lib/theme.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const wrapper = ({
  children
}: {
  children: React.ReactNode
}): React.JSX.Element => (
  <ThemeProvider theme={theme}>
    <I18n lang="en" dictRequire={() => ({})}>
      {children}
    </I18n>
  </ThemeProvider>
)

const step = (id: string, onLeave?: () => void): PersonalizeStep => ({
  id,
  title: `Title ${id}`,
  description: `About ${id}`,
  content: <p>Content {id}</p>,
  onLeave
})

const dialog = (
  props: Partial<PersonalizeDialogProps> &
    Pick<PersonalizeDialogProps, 'onSeen'>
): React.JSX.Element => (
  <PersonalizeDialog
    title="Make it yours"
    steps={[step('a'), step('b'), step('c')]}
    seen={[]}
    {...props}
  />
)

const click = (name: string): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('PersonalizeDialog', () => {
  it('waits while the seen steps are unknown, and stays closed once every step is seen', () => {
    const onSeen = vi.fn()
    const { rerender } = render(dialog({ seen: null, onSeen }), { wrapper })
    expect(screen.queryByRole('dialog')).toBeNull()

    rerender(dialog({ steps: [step('a')], seen: ['a'], onSeen }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('walks through the steps not seen, announces each, and marks them all seen on Done', () => {
    const onSeen = vi.fn()
    const leaveB = vi.fn()
    render(
      dialog({
        steps: [step('a'), step('b', leaveB), step('c')],
        seen: ['a', 'old'],
        onSeen
      }),
      { wrapper }
    )

    const opened = screen.getByRole('dialog', { name: 'Make it yours' })
    expect(opened.getAttribute('aria-describedby')).toBe(
      screen.getByText('About b').id
    )
    expect(screen.getByRole('status').textContent).toBe('Step 1 of 2')
    expect(screen.getByRole('heading', { name: 'Title b' })).toBeTruthy()
    click('Next')
    expect(leaveB).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status').textContent).toBe('Step 2 of 2')
    click('Back')
    expect(leaveB).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Next' })).toBe(
      document.activeElement
    )
    click('Next')
    click('Done')

    expect(onSeen).toHaveBeenCalledWith(['a', 'old', 'b', 'c'])
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps the steps it opened with when the app offers others meanwhile', () => {
    const onSeen = vi.fn()
    const { rerender } = render(
      dialog({ steps: [step('a'), step('b')], onSeen }),
      { wrapper }
    )
    rerender(dialog({ steps: [step('a'), step('b'), step('c')], onSeen }))

    expect(screen.getByRole('status').textContent).toBe('Step 1 of 2')
  })

  it('keeps showing a step the app no longer offers, and still closes', () => {
    const onSeen = vi.fn()
    const { rerender } = render(
      dialog({ steps: [step('a'), step('b')], onSeen }),
      { wrapper }
    )
    click('Next')
    rerender(dialog({ steps: [step('a')], onSeen }))

    expect(screen.getByText('Content b')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Step 2 of 2')
    click('Done')
    expect(onSeen).toHaveBeenCalledWith(['a', 'b'])
  })

  it('ignores Escape unless asked, then closes with the steps shown only', () => {
    const onSeen = vi.fn()
    const { unmount } = render(dialog({ onSeen }), { wrapper })
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.getByRole('dialog')).toBeTruthy()
    unmount()

    const escapedSeen = vi.fn()
    const leaveA = vi.fn()
    render(
      dialog({
        steps: [step('a', leaveA), step('b')],
        closeOnEscape: true,
        onSeen: escapedSeen
      }),
      { wrapper }
    )
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(leaveA).toHaveBeenCalledTimes(1)
    expect(escapedSeen).toHaveBeenCalledWith(['a'])
    expect(onSeen).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('leaves the steps shown after the current one too, when closed after Back', () => {
    const onSeen = vi.fn()
    const leaveB = vi.fn()
    render(
      dialog({
        steps: [step('a'), step('b', leaveB)],
        closeOnEscape: true,
        onSeen
      }),
      { wrapper }
    )
    click('Next')
    click('Back')
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(leaveB).toHaveBeenCalledTimes(1)
    expect(onSeen).toHaveBeenCalledWith(['a', 'b'])
  })

  it('ignores the second click of a double click, on Next and on Done', () => {
    const onSeen = vi.fn()
    render(dialog({ onSeen }), { wrapper })
    click('Next')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }), { detail: 2 })
    expect(screen.getByRole('status').textContent).toBe('Step 2 of 3')

    click('Next')
    fireEvent.click(screen.getByRole('button', { name: 'Done' }), { detail: 2 })
    expect(onSeen).not.toHaveBeenCalled()
  })

  it('starts each step with a fresh content, scrolled to the top', () => {
    const Draft = ({ text }: { text: string }): React.JSX.Element => {
      const [draft] = useState(text)
      return <p>{draft}</p>
    }
    render(
      dialog({
        steps: ['a', 'b'].map(id => ({
          ...step(id),
          content: <Draft text={`Draft ${id}`} />
        })),
        onSeen: vi.fn()
      }),
      { wrapper }
    )
    const scroller = screen
      .getByText('Draft a')
      .closest('.MuiDialogContent-root')!
    scroller.scrollTop = 100
    click('Next')

    expect(screen.getByText('Draft b')).toBeTruthy()
    expect(scroller.scrollTop).toBe(0)
  })
})
