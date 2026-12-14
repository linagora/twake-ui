import { List, Stack } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React from 'react'
import { within } from 'storybook/test'

import { Folder, Icon } from '@linagora/twake-icons'

import image from '../../stories/images/mountains.png'
import NotificationItem from './NotificationItem.js'

const noop = (): void => {}

const appBadge = <Icon icon={Folder} size={12} aria-hidden />
const appIcon = <Icon icon={Folder} size={32} aria-hidden />

const meta: Meta<typeof NotificationItem> = {
  title: 'Notifications/NotificationItem',
  component: NotificationItem,
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    preview: { control: 'text' },
    time: { control: 'text' },
    unread: { control: 'boolean' }
  },
  decorators: [
    (Story): React.JSX.Element => (
      <List sx={{ width: '100%', maxWidth: 380 }}>
        <Story />
      </List>
    )
  ]
}

export default meta
type Story = StoryObj<typeof meta>

const accept = [
  { id: 'accept', label: 'Accept' },
  { id: 'decline', label: 'Decline' }
]

const shared = (
  <>
    <strong>Alice Martin</strong> shared <strong>Website redesign</strong> with
    you
  </>
)

export const Default: Story = {
  args: {
    title: shared,
    preview: 'Bob left a note on the project: the new homepage is ready.',
    time: '10m',
    unread: true,
    initials: 'AM',
    appIcon: appBadge,
    actions: accept,
    onClick: noop,
    onAction: noop,
    onToggleRead: noop,
    onArchive: noop
  }
}

export const Screenshot: Story = {
  tags: ['argos'],
  // A focus, as a hover does not reach the snapshot
  play: ({ canvasElement }) => {
    const items = within(canvasElement).getAllByTestId('notification-item')
    within(items[1]).getByRole('button', { name: 'Archive' }).focus()
  },
  render: () => (
    <Stack spacing={2} sx={{ maxWidth: 380 }}>
      <List>
        <NotificationItem
          title={shared}
          preview="Bob left a note on the project: the new homepage is ready, please have a look at it before the end of the week and tell us what you think."
          time="10m"
          unread
          initials="AM"
          appIcon={appBadge}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
        <NotificationItem
          title={shared}
          time="1h"
          avatarUrl={image}
          initials="AM"
          appIcon={appBadge}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
        <NotificationItem
          title={shared}
          time="Yesterday"
          unread
          appIcon={appIcon}
          actions={accept}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
        <NotificationItem
          title={shared}
          time="2h"
          appIcon={appIcon}
          actions={accept}
          action={{ id: 'accept', state: 'pending' }}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
        <NotificationItem
          title={shared}
          time="2h"
          appIcon={appIcon}
          actions={accept}
          action={{ id: 'accept', state: 'done' }}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
        <NotificationItem
          title={shared}
          time="2h"
          appIcon={appIcon}
          actions={accept}
          action={{ id: 'accept', state: 'refused' }}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
        <NotificationItem
          title={shared}
          time="2h"
          appIcon={appIcon}
          actions={accept}
          action={{ id: 'accept', state: 'failed' }}
          onClick={noop}
          onToggleRead={noop}
          onArchive={noop}
        />
      </List>
    </Stack>
  )
}
