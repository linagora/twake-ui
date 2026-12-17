import {
  Button,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack
} from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React from 'react'

import { CrossMedium, Icon } from '@linagora/twake-icons'

import Dialog from '../Dialog/index.js'
import DockedDialog, { DockedDialogProps, DockedDialogSize } from './index.js'

const sizes: DockedDialogSize[] = ['small', 'medium', 'large']

const meta: Meta<typeof DockedDialog> = {
  title: 'DockedDialog',
  component: DockedDialog,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: sizes },
    fullScreen: { control: 'boolean' },
    draggable: { control: 'boolean' }
  }
}

export default meta
type Story = StoryObj<typeof meta>

// A page that keeps working under the docked dialog, and opens a modal over it
const Page: React.FC<Omit<DockedDialogProps, 'open' | 'ref'>> = props => {
  const [isDocked, setDocked] = React.useState(true)
  const [isModalOpen, setModalOpen] = React.useState(false)
  const [clicks, setClicks] = React.useState(0)

  return (
    <Stack spacing={2} sx={{ p: 3, alignItems: 'flex-start' }}>
      <Button onClick={() => setDocked(true)}>Open the docked dialog</Button>
      <Button onClick={() => setClicks(count => count + 1)}>
        Clicked {clicks} times
      </Button>
      <Button onClick={() => setModalOpen(true)}>Open a modal</Button>
      <DockedDialog {...props} open={isDocked} aria-labelledby="docked-title">
        <IconButton
          aria-label="Close"
          sx={{ position: 'absolute', top: '1.15rem', right: '1.15rem' }}
          onClick={() => setDocked(false)}
        >
          <Icon icon={CrossMedium} />
        </IconButton>
        <DialogTitle id="docked-title" className="dialogTitleWithClose">
          New message
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            The page stays usable: click it, open a modal. Only the close button
            closes this dialog.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button>Send</Button>
        </DialogActions>
      </DockedDialog>
      <Dialog
        open={isModalOpen}
        size="small"
        aria-labelledby="modal-title"
        onClose={() => setModalOpen(false)}
      >
        <DialogTitle id="modal-title">
          A modal over the docked dialog
        </DialogTitle>
        <DialogActions>
          <Button onClick={() => setModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export const Default: Story = {
  args: { size: 'medium' },
  render: args => <Page {...args} />
}

export const Draggable: Story = {
  args: { size: 'medium', draggable: true },
  render: args => <Page {...args} />
}
