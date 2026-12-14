// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within
} from '@testing-library/react'
import React from 'react'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'

import { I18n } from 'twake-i18n'

import NotificationItem from './NotificationItem.js'
import NotificationPanel, { NotificationEntry } from './NotificationPanel.js'
import { theme } from '../../lib/theme.js'

const MINUTE = 60000
const DAY = 24 * 60 * MINUTE

// Before the fixtures: they are built at module load, in the process zone
const initialTimeZone = process.env.TZ
process.env.TZ = 'Europe/Paris'

const now = new Date(2026, 10, 18, 15, 0)
const ago = (minutes: number, from = now): Date =>
  new Date(from.getTime() - minutes * MINUTE)

const entries: NotificationEntry[] = [
  {
    id: 'a',
    title: <strong>Alice Martin shared Website redesign</strong>,
    initials: 'AM',
    unread: true,
    updatedAt: ago(10),
    actions: [
      { id: 'accept', label: 'Accept' },
      { id: 'decline', label: 'Decline' }
    ]
  },
  {
    id: 'b',
    title: 'Bob commented',
    unread: false,
    updatedAt: ago((3 * DAY) / MINUTE)
  },
  {
    id: 'c',
    title: 'Old news',
    unread: true,
    updatedAt: ago((30 * DAY) / MINUTE)
  }
]

type Handlers = Record<
  'onClose' | 'onNotificationClick' | 'onAction' | 'onToggleRead' | 'onArchive',
  ReturnType<typeof vi.fn>
>

const setup = (
  props: Partial<React.ComponentProps<typeof NotificationPanel>> = {}
): Handlers => {
  const handlers: Handlers = {
    onClose: vi.fn(),
    onNotificationClick: vi.fn(),
    onAction: vi.fn(),
    onToggleRead: vi.fn(),
    onArchive: vi.fn()
  }
  render(
    <ThemeProvider theme={theme}>
      <I18n lang="en" dictRequire={() => ({})}>
        <NotificationPanel notifications={entries} {...handlers} {...props} />
      </I18n>
    </ThemeProvider>
  )
  return handlers
}

afterAll(() => {
  if (initialTimeZone === undefined) delete process.env.TZ
  else process.env.TZ = initialTimeZone
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const setClock = (date: Date): void => {
  vi.useFakeTimers()
  vi.setSystemTime(date)
}

describe('NotificationPanel', () => {
  it('lists the groups with their notifications and the unread count', () => {
    setClock(now)
    setup()

    ;['Today', 'This week', 'Earlier'].forEach(name =>
      expect(screen.queryByText(name)).not.toBe(null)
    )
    expect(screen.getByTestId('unread-count').textContent).toBe('2')
    expect(screen.queryByText('10m')).not.toBe(null)
    expect(screen.queryByText('Nov 15')).not.toBe(null)
  })

  it('hides a group without notifications', () => {
    setClock(now)
    setup({ notifications: [entries[0]] })

    expect(screen.queryByText('This week')).toBe(null)
  })

  it('shows yesterday and no NaN for an invalid date', () => {
    setClock(now)
    setup({
      notifications: [
        { id: 'y', title: 'Yesterday one', updatedAt: ago(20 * 60) },
        { id: 'x', title: 'Broken date', updatedAt: 'not a date' }
      ]
    })

    expect(screen.queryByText('Yesterday')).not.toBe(null)
    expect(document.body.textContent).not.toContain('NaN')
  })

  it('refreshes the times and the groups every minute', () => {
    setClock(new Date(2026, 10, 18, 23, 59, 30))
    setup({
      notifications: [
        {
          id: 'm',
          title: 'Late one',
          updatedAt: new Date(2026, 10, 18, 23, 50)
        }
      ]
    })
    expect(screen.queryByText('Today')).not.toBe(null)
    expect(screen.queryByText('9m')).not.toBe(null)

    act(() => {
      vi.advanceTimersByTime(MINUTE)
    })

    expect(screen.queryByText('This week')).not.toBe(null)
    expect(screen.queryByText('Yesterday')).not.toBe(null)
  })

  it('stops its clock when it unmounts', () => {
    setClock(now)
    setup()

    cleanup()

    expect(vi.getTimerCount()).toBe(0)
  })

  it('calls back with the id of the clicked notification', () => {
    const { onNotificationClick } = setup()

    fireEvent.click(screen.getByText('Bob commented'))

    expect(onNotificationClick).toHaveBeenCalledWith('b')
  })

  it('answers an action without following the redirection', () => {
    const { onNotificationClick, onAction } = setup()

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }))

    expect(onAction).toHaveBeenCalledWith('a', 'accept')
    expect(onNotificationClick).not.toHaveBeenCalled()
  })

  it('keeps the buttons out of the line that opens the notification', () => {
    setup()

    const line = screen.getByRole('button', { name: /Alice Martin shared/ })

    expect(line.querySelector('button')).toBe(null)
    expect(line.textContent).not.toContain('Accept')
  })

  it('offers to mark a read notification as unread and the reverse', () => {
    const { onNotificationClick, onToggleRead } = setup()
    const items = screen.getAllByTestId('notification-item')

    expect(
      within(items[0]).queryByRole('button', { name: 'Mark as read' })
    ).not.toBe(null)
    fireEvent.click(
      within(items[1]).getByRole('button', { name: 'Mark as unread' })
    )

    expect(onToggleRead).toHaveBeenCalledWith('b')
    expect(onNotificationClick).not.toHaveBeenCalled()
  })

  it('archives and closes', () => {
    const { onClose, onNotificationClick, onArchive } = setup()

    fireEvent.click(
      within(screen.getAllByTestId('notification-item')[2]).getByRole(
        'button',
        { name: 'Archive' }
      )
    )
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(onArchive).toHaveBeenCalledWith('c')
    expect(onNotificationClick).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows a button only when its callback is given', () => {
    setup({
      onToggleRead: undefined,
      onArchive: undefined,
      onFilterClick: undefined,
      onMoreClick: undefined
    })

    ;['Mark as read', 'Archive', 'Filter', 'More options'].forEach(name =>
      expect(screen.queryByRole('button', { name })).toBe(null)
    )
  })

  it('tells assistive technologies which notifications are unread', () => {
    setup()

    expect(screen.getAllByRole('img', { name: 'Unread' })).toHaveLength(2)
  })

  it('announces the outcome in a region that was already there', () => {
    const item = (state: 'pending' | 'done'): React.ReactElement => (
      <ThemeProvider theme={theme}>
        <I18n lang="en" dictRequire={() => ({})}>
          <NotificationItem
            title="Bob"
            time="10m"
            action={{ id: 'accept', state }}
            onClick={() => {}}
          />
        </I18n>
      </ThemeProvider>
    )
    const { rerender } = render(item('pending'))
    const status = screen.getByRole('status')

    rerender(item('done'))

    expect(status.textContent).toBe('Done')
  })

  it('offers the redirection after a failed action', () => {
    const { onNotificationClick } = setup({
      notifications: [
        { ...entries[0], action: { id: 'accept', state: 'failed' } }
      ]
    })

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(screen.queryByText('Action failed')).not.toBe(null)
    expect(onNotificationClick).toHaveBeenCalledTimes(1)
    expect(onNotificationClick).toHaveBeenCalledWith('a')
  })
})
