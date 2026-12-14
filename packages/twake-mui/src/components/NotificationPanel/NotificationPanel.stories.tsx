import { Paper } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import MockDate from 'mockdate'
import React from 'react'
import { within } from 'storybook/test'

import { Folder, Icon } from '@linagora/twake-icons'

import NotificationPanel, { NotificationEntry } from './NotificationPanel.js'

const noop = (): void => {}

const now = new Date(2026, 10, 18, 15, 0)
const ago = (minutes: number): Date => new Date(now.getTime() - minutes * 60000)

const appBadge = <Icon icon={Folder} size={12} aria-hidden />

const notifications: NotificationEntry[] = [
  {
    id: '1',
    title: (
      <>
        <strong>Alice Martin</strong> commented in{' '}
        <strong>Website redesign</strong>
      </>
    ),
    preview:
      'I reviewed the timeline and think we should start with the homepage',
    initials: 'AM',
    appIcon: appBadge,
    unread: true,
    updatedAt: ago(10)
  },
  {
    id: '2',
    title: (
      <>
        <strong>Bob</strong> shared <strong>Website redesign</strong> with you
      </>
    ),
    initials: 'B',
    appIcon: appBadge,
    unread: true,
    updatedAt: ago(50),
    actions: [
      { id: 'accept', label: 'Accept' },
      { id: 'decline', label: 'Decline' }
    ]
  },
  {
    id: '3',
    title: (
      <>
        <strong>Alice Martin</strong> assigned you to{' '}
        <strong>Website redesign</strong>
      </>
    ),
    initials: 'AM',
    appIcon: appBadge,
    unread: false,
    updatedAt: ago(60 * 24 * 3)
  },
  {
    id: '4',
    title: (
      <>
        <strong>Bob</strong> mentioned you in <strong>Website redesign</strong>
      </>
    ),
    preview: 'Can you check the latest mockups?',
    initials: 'B',
    appIcon: appBadge,
    unread: false,
    updatedAt: ago(60 * 24 * 30)
  }
]

const meta: Meta<typeof NotificationPanel> = {
  title: 'Notifications/NotificationPanel',
  component: NotificationPanel,
  tags: ['autodocs'],
  beforeEach: () => {
    MockDate.set(now)
    return (): void => MockDate.reset()
  },
  decorators: [
    (Story): React.JSX.Element => (
      <Paper sx={{ width: '100%', maxWidth: 400 }}>
        <Story />
      </Paper>
    )
  ]
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    notifications,
    onClose: noop,
    onFilterClick: noop,
    onMoreClick: noop,
    onNotificationClick: noop,
    onAction: noop,
    onToggleRead: noop,
    onArchive: noop
  }
}

export const Screenshot: Story = {
  ...Default,
  tags: ['argos'],
  play: ({ canvasElement }) => {
    const items = within(canvasElement).getAllByTestId('notification-item')
    within(items[1]).getByRole('button', { name: 'Archive' }).focus()
  }
}
