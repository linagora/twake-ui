import {
  Button,
  FormControlLabel,
  MenuItem,
  Switch,
  TextField
} from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'
import { action } from 'storybook/actions'

import { CalendarApp, Icon } from '@linagora/twake-icons'

import {
  ManageEventsDialog,
  Placeholder,
  suggestions
} from '../../stories/ManageEventsDialog.js'
import Widget, { WidgetSpan } from '../Widget/index.js'
import WidgetManageDialog, { WidgetManageDialogProps } from './index.js'

const meta: Meta<typeof WidgetManageDialog> = {
  title: 'WidgetManageDialog',
  component: WidgetManageDialog,
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    children: { control: false },
    preview: { control: false },
    saveDisabled: { control: 'boolean' },
    onClose: { action: 'close' },
    onSave: { action: 'save' }
  }
}

export default meta
type Story = StoryObj<typeof WidgetManageDialog>

const icon = <Icon icon={CalendarApp} size={18} />

const DefaultComponent = (): React.ReactElement => {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState({
    name: 'Upcoming events',
    filters: suggestions.slice(0, 1)
  })

  return (
    <>
      <Button variant="contained" onClick={() => setOpen(true)}>
        Manage widget
      </Button>
      {open && (
        <ManageEventsDialog
          settings={settings}
          widget={{ icon, badge: 4 }}
          onClose={() => {
            setOpen(false)
            action('close')()
          }}
          onSave={newSettings => {
            setSettings(newSettings)
            setOpen(false)
            action('save')(newSettings.name)
          }}
        />
      )}
    </>
  )
}

export const Default: Story = {
  render: () => <DefaultComponent />
}

// Other fields, with the same state shared with the preview
const OtherFieldsDialog = (
  props: WidgetManageDialogProps
): React.ReactElement => {
  const [draft, setDraft] = useState({
    account: 'Work',
    columns: 2 as WidgetSpan,
    showCount: true
  })

  return (
    <WidgetManageDialog
      {...props}
      preview={
        <Widget
          icon={icon}
          title={`${draft.account} emails`}
          badge={draft.showCount ? 12 : undefined}
          size={{ span: draft.columns, height: 276 }}
        >
          <Placeholder />
        </Widget>
      }
    >
      <TextField
        select
        label="Account"
        value={draft.account}
        onChange={event => setDraft({ ...draft, account: event.target.value })}
      >
        <MenuItem value="Work">Work</MenuItem>
        <MenuItem value="Personal">Personal</MenuItem>
      </TextField>
      <TextField
        select
        label="Columns"
        value={draft.columns}
        onChange={event =>
          setDraft({
            ...draft,
            columns: Number(event.target.value) as WidgetSpan
          })
        }
      >
        <MenuItem value={1}>1</MenuItem>
        <MenuItem value={2}>2</MenuItem>
        <MenuItem value={3}>3</MenuItem>
      </TextField>
      <FormControlLabel
        control={
          <Switch
            checked={draft.showCount}
            onChange={(_, showCount) => setDraft({ ...draft, showCount })}
          />
        }
        label="Show the number of unread emails"
      />
    </WidgetManageDialog>
  )
}

export const OtherFields: Story = {
  tags: ['argos'],
  render: args => <OtherFieldsDialog {...args} />
}

export const Screenshot: Story = {
  tags: ['argos'],
  render: args => (
    <ManageEventsDialog
      settings={{
        name: 'Upcoming events',
        filters: suggestions.slice(0, 2)
      }}
      widget={{ icon, badge: 4 }}
      onClose={args.onClose}
      onSave={args.onSave}
    />
  )
}

export const NoPreviewScreenshot: Story = {
  tags: ['argos'],
  render: args => (
    <WidgetManageDialog {...args}>
      <TextField label="Name" defaultValue="Upcoming events" fullWidth />
    </WidgetManageDialog>
  )
}
