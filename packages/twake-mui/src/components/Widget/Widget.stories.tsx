import { Box, Button, Divider, IconButton } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'
import { action } from 'storybook/actions'

import {
  Bell,
  BellOff,
  CalendarApp,
  Icon,
  Openwith,
  Plus
} from '@linagora/twake-icons'

import {
  EventsSettings,
  ManageEventsDialog,
  Placeholder,
  suggestions
} from '../../stories/ManageEventsDialog.js'
import WidgetBoard from '../WidgetBoard/index.js'
import Widget, {
  WidgetManageOption,
  WidgetMoveOption,
  WidgetOption,
  WidgetProps,
  WidgetRemoveOption,
  WidgetSize
} from './index.js'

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
    options: { control: false },
    onMovingChange: { action: 'movingChange' },
    onSizeChange: { action: 'sizeChange' },
    onResizeEnd: { action: 'resizeEnd' },
    onRemove: { action: 'remove' }
  },
  args: {
    title: 'Upcoming events',
    badge: 4,
    action: openButton,
    options: (
      <>
        <WidgetMoveOption />
        <WidgetManageOption onClick={action('manage')} />
        <Divider />
        <WidgetRemoveOption />
      </>
    ),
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
type Story = StoryObj<typeof Widget>

type ManagedWidgetProps = WidgetProps & {
  initialTitle: string
  initialSize: WidgetSize
}

// What an app does: it opens the manage dialog when the widget asks for it, and
// saves the settings
const ManagedWidget = ({
  initialTitle,
  initialSize,
  ...props
}: ManagedWidgetProps): React.ReactElement => {
  const [settings, setSettings] = useState<EventsSettings>({
    name: initialTitle,
    filters: []
  })
  const [size, setSize] = useState(initialSize)
  const [managing, setManaging] = useState(false)
  const [aiInsights, setAiInsights] = useState(true)

  return (
    <>
      <Widget
        {...props}
        title={settings.name}
        filters={settings.filters}
        size={size}
        onSizeChange={newSize => {
          setSize(newSize)
          props.onSizeChange?.(newSize)
        }}
        options={
          <>
            <WidgetMoveOption />
            <WidgetManageOption
              onClick={() => {
                setManaging(true)
                action('manage')()
              }}
            />
            <WidgetOption
              icon={<Icon icon={aiInsights ? BellOff : Bell} size={16} />}
              onClick={() => {
                setAiInsights(!aiInsights)
                action('aiInsightsChange')(!aiInsights)
              }}
            >
              {aiInsights ? 'Turn off AI insights' : 'Turn on AI insights'}
            </WidgetOption>
            <Divider />
            <WidgetRemoveOption />
          </>
        }
      >
        <Placeholder />
      </Widget>
      {managing && (
        <ManageEventsDialog
          settings={settings}
          widget={{ icon: props.icon, badge: props.badge, size }}
          onClose={() => {
            setManaging(false)
            action('WidgetManageDialog close')()
          }}
          onSave={({ name, filters }) => {
            setSettings({ name, filters })
            setManaging(false)
            // Without the icons, that are React elements
            action('WidgetManageDialog save')({
              name,
              filters: filters.map(({ id, label }) => ({ id, label }))
            })
          }}
        />
      )}
    </>
  )
}

const DefaultComponent = (props: WidgetProps): React.ReactElement => {
  const [removed, setRemoved] = useState(false)

  if (removed) {
    return <Button onClick={() => setRemoved(false)}>Restore widget</Button>
  }

  return (
    <WidgetBoard
      order={['events']}
      onOrderChange={action('orderChange')}
      renderWidget={() => (
        <ManagedWidget
          {...props}
          initialTitle="Upcoming events"
          initialSize={{ span: 2, height: 276 }}
          onRemove={() => {
            setRemoved(true)
            props.onRemove?.()
          }}
        />
      )}
    />
  )
}

export const Default: Story = {
  render: args => <DefaultComponent {...args} />
}

const boardWidgets: Record<string, { title: string; size: WidgetSize }> = {
  events: { title: 'Upcoming events', size: { span: 2, height: 300 } },
  emails: { title: 'Emails', size: { span: 1, height: 276 } },
  tasks: { title: 'Tasks', size: { span: 1, height: 420 } },
  notes: { title: 'Notes', size: { span: 1, height: 276 } },
  drive: { title: 'Drive', size: { span: 1, height: 276 } }
}

// "Move" on any widget: drag the widgets to reorder them, their corner to resize
const BoardComponent = (props: WidgetProps): React.ReactElement => {
  const [order, setOrder] = useState(Object.keys(boardWidgets))

  return (
    <WidgetBoard
      order={order}
      onOrderChange={newOrder => {
        setOrder(newOrder)
        action('orderChange')(newOrder)
      }}
      onMovingChange={action('movingChange')}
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

// The button before the menu is any element of the app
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

// The app chooses the options of the menu, and there is no menu without them
export const CustomOptions: Story = {
  render: args => (
    <Box sx={{ display: 'grid', gap: 5, maxWidth: 513 }}>
      <Widget
        {...args}
        title="Custom options only"
        options={
          <>
            <WidgetOption
              icon={<Icon icon={Plus} size={16} />}
              onClick={action('new')}
            >
              New event
            </WidgetOption>
            <WidgetOption disabled>Not available</WidgetOption>
            <WidgetOption destructive onClick={action('clear')}>
              Clear the history
            </WidgetOption>
          </>
        }
      >
        <Placeholder />
      </Widget>
      <Widget
        {...args}
        title="Library option with its own label"
        options={<WidgetMoveOption>Move or resize</WidgetMoveOption>}
      >
        <Placeholder />
      </Widget>
      <Widget {...args} title="No options" options={undefined}>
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
      <Widget {...args} filters={suggestions.slice(0, 2)}>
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
