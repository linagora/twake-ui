import { Box, Button, IconButton } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'
import { action } from 'storybook/actions'

import { CalendarApp, Icon, Openwith, Plus } from '@linagora/twake-icons'

import WidgetBoard from '../WidgetBoard/index.js'
import Widget, { WidgetProps, WidgetSize } from './index.js'

const openButton = (
  <IconButton
    href="https://twake.app"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Open in a new tab"
    onClick={action('open')}
  >
    <Icon icon={Openwith} size={16} />
  </IconButton>
)

const meta: Meta<typeof Widget> = {
  title: 'Widget',
  component: Widget,
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    badge: { control: 'text' },
    action: { control: false },
    icon: { control: false },
    moving: { control: 'boolean' },
    onMovingChange: { action: 'movingChange' },
    onSizeChange: { action: 'sizeChange' },
    onResizeEnd: { action: 'resizeEnd' },
    onRemove: { action: 'remove' }
  },
  args: {
    title: 'Upcoming events',
    badge: 4,
    action: openButton,
    icon: <Icon icon={CalendarApp} size={18} />
  },
  decorators: [
    (Story): React.ReactElement => (
      <Box
        sx={theme => ({
          padding: 5,
          background: `linear-gradient(200deg, ${theme.vars.palette.primary.light}, ${theme.vars.palette.primary.dark})`
        })}
      >
        <Story />
      </Box>
    )
  ]
}

export default meta

const Placeholder = (): React.ReactElement => (
  <Box
    sx={{
      flex: '1 0 200px',
      borderRadius: '12px',
      backgroundColor: 'background.paper',
      display: 'grid',
      placeItems: 'center'
    }}
  >
    Any content
  </Box>
)

const filters = [
  { id: 'michele', label: 'Michele Dupont' },
  { id: 'launch', label: 'Product launch' }
]
type Story = StoryObj<typeof Widget>

type ManagedWidgetProps = WidgetProps & {
  initialTitle: string
  initialSize: WidgetSize
}

// What an app does: it keeps the size
const ManagedWidget = ({
  initialTitle,
  initialSize,
  ...props
}: ManagedWidgetProps): React.ReactElement => {
  const [size, setSize] = useState(initialSize)

  return (
    <Widget
      {...props}
      title={initialTitle}
      size={size}
      onSizeChange={newSize => {
        setSize(newSize)
        props.onSizeChange?.(newSize)
      }}
    >
      <Placeholder />
    </Widget>
  )
}

const boardWidgets: Record<string, { title: string; size: WidgetSize }> = {
  events: { title: 'Upcoming events', size: { span: 2, height: 300 } },
  emails: { title: 'Emails', size: { span: 1, height: 276 } },
  tasks: { title: 'Tasks', size: { span: 1, height: 420 } },
  notes: { title: 'Notes', size: { span: 1, height: 276 } },
  drive: { title: 'Drive', size: { span: 1, height: 276 } }
}

// In move mode: drag the widgets to reorder them, their corner to resize
const BoardComponent = (props: WidgetProps): React.ReactElement => {
  const [order, setOrder] = useState(Object.keys(boardWidgets))
  const [moving, setMoving] = useState(false)

  return (
    <>
      <Button
        variant="contained"
        sx={{ marginBottom: 3 }}
        onClick={() => setMoving(true)}
      >
        Move the widgets
      </Button>
      <WidgetBoard
        order={order}
        moving={moving}
        onOrderChange={newOrder => {
          setOrder(newOrder)
          action('orderChange')(newOrder)
        }}
        onMovingChange={value => {
          setMoving(value)
          action('movingChange')(value)
        }}
        renderWidget={id => (
          <ManagedWidget
            {...props}
            initialTitle={boardWidgets[id].title}
            initialSize={boardWidgets[id].size}
            onRemove={() => {
              setOrder(prev => prev.filter(other => other !== id))
              props.onRemove?.()
            }}
          />
        )}
      />
    </>
  )
}

export const Board: Story = {
  render: args => <BoardComponent {...args} />
}

// The content makes it taller
const smallest: WidgetSize = { span: 1, height: 0 }

const events = [
  'Sprint planning with the product and design teams',
  'Lunch',
  'Interview for the front-end developer position',
  'Demo of the new home to the customer success team'
]

const eventStyle = {
  padding: 1.5,
  borderRadius: '12px',
  backgroundColor: 'background.paper'
}

// Move and drag the corner: the first widget stops at the height of its text,
// taller when it is narrow. The list of the second one scrolls from 120px
const ContentHeightComponent = (props: WidgetProps): React.ReactElement => (
  <Box
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: '19px'
    }}
  >
    <Widget {...props} title="Whole content" defaultSize={smallest}>
      <Box sx={{ display: 'grid', gap: 1 }}>
        {events.map(event => (
          <Box key={event} sx={eventStyle}>
            {event}
          </Box>
        ))}
      </Box>
    </Widget>
    <Widget {...props} title="Scrolling list" defaultSize={smallest}>
      <Box sx={{ flex: '1 1 120px', overflow: 'auto' }}>
        <Box sx={{ display: 'grid', gap: 1 }}>
          {events.map(event => (
            <Box key={event} sx={eventStyle}>
              {event}
            </Box>
          ))}
        </Box>
      </Box>
    </Widget>
  </Box>
)

export const ContentHeight: Story = {
  tags: ['argos'],
  render: args => <ContentHeightComponent {...args} />
}

// The button of the header is any element of the app
export const CustomAction: Story = {
  tags: ['argos'],
  render: args => (
    <Box sx={{ display: 'grid', gap: 5, maxWidth: 513 }}>
      <Widget
        {...args}
        action={
          <IconButton aria-label="New event" onClick={action('new')}>
            <Icon icon={Plus} size={16} />
          </IconButton>
        }
      >
        <Placeholder />
      </Widget>
      <Widget
        {...args}
        action={
          <Button size="small" onClick={action('see all')}>
            See all
          </Button>
        }
      >
        <Placeholder />
      </Widget>
      <Widget {...args} action={undefined}>
        <Placeholder />
      </Widget>
    </Box>
  )
}

export const Screenshot: Story = {
  tags: ['argos'],
  render: args => (
    <Box sx={{ display: 'grid', gap: 5, maxWidth: 513 }}>
      <Widget {...args} onRemove={() => undefined}>
        <Placeholder />
      </Widget>
      <Widget {...args} filters={filters}>
        <Placeholder />
      </Widget>
      <Widget {...args} moving onRemove={() => undefined}>
        <Placeholder />
      </Widget>
      <Widget title="Title only">
        <Placeholder />
      </Widget>
    </Box>
  )
}
