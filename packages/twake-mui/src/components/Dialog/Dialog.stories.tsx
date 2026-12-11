import {
  Button,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItemIcon,
  Stack
} from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React from 'react'

import {
  CrossMedium,
  FileTypeFolder,
  FileTypeText,
  Icon
} from '@linagora/twake-icons'

import ListItemButton from '../ListItemButton/index.js'
import ListItemText from '../ListItemText/index.js'
import DialogDragHandle from './DialogDragHandle.js'
import Dialog, { DialogProps, DialogSize } from './index.js'

const sizes: DialogSize[] = ['small', 'medium', 'large', 'full']

const meta: Meta<typeof Dialog> = {
  title: 'Dialog',
  component: Dialog,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: sizes },
    fullScreen: { control: 'boolean' },
    draggable: { control: 'boolean' },
    scroll: { control: 'select', options: ['paper', 'body'] }
  }
}

export default meta
type Story = StoryObj<typeof meta>

// The cozy-ui doc example: a close button, a title, a list and two actions
const ExampleDialog: React.FC<DialogProps> = props => (
  <Dialog aria-labelledby="dialog-title" {...props}>
    <IconButton
      aria-label="Close"
      size="medium"
      sx={{ position: 'absolute', top: '1.15rem', right: '1.15rem' }}
      onClick={event => props.onClose?.(event, 'backdropClick')}
    >
      <Icon icon={CrossMedium} />
    </IconButton>
    <DialogTitle id="dialog-title" className="dialogTitleWithClose">
      Ada Lovelace
    </DialogTitle>
    <Divider />
    <List sx={{ my: 1 }}>
      <ListItemButton>
        <ListItemIcon>
          <Icon icon={FileTypeFolder} size={32} />
        </ListItemIcon>
        <ListItemText primary="I'm a primary text" />
      </ListItemButton>
      <Divider variant="inset" />
      <ListItemButton>
        <ListItemIcon>
          <Icon icon={FileTypeText} size={32} />
        </ListItemIcon>
        <ListItemText
          primary="I'm a primary text"
          secondary="I'm a secondary text"
        />
      </ListItemButton>
      <Divider variant="inset" />
      <ListItemButton>
        <ListItemIcon>
          <Icon icon={FileTypeText} size={32} />
        </ListItemIcon>
        <ListItemText primary="I'm a primary text" />
      </ListItemButton>
    </List>
    <Divider />
    <DialogActions>
      <Button
        variant="outlined"
        onClick={event => props.onClose?.(event, 'backdropClick')}
      >
        Close Modal
      </Button>
      <Button>Click Me</Button>
    </DialogActions>
  </Dialog>
)

const OpenableDialog: React.FC<DialogProps> = props => {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Toggle modal</Button>
      <ExampleDialog {...props} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export const Default: Story = {
  args: { size: 'medium' },
  render: args => <OpenableDialog {...args} />
}

// Renders the dialog in the flow of the page rather than over it
const staticProps = {
  open: true,
  disablePortal: true,
  hideBackdrop: true,
  disableAutoFocus: true,
  disableScrollLock: true,
  sx: { position: 'static', '& .MuiDialog-container': { height: 'auto' } }
} satisfies Partial<DialogProps>

// Visual Regression - Dialog styles
export const Screenshot: Story = {
  tags: ['argos'],
  render: () => (
    <Stack spacing={4}>
      <section>
        <h3 style={{ marginBottom: '12px' }}>Example</h3>
        <ExampleDialog {...staticProps} />
      </section>

      {sizes.map(size => (
        <section key={size}>
          <h3 style={{ marginBottom: '12px' }}>{size}</h3>
          <Dialog {...staticProps} size={size} fullScreen={false}>
            <DialogTitle>Dialog Title</DialogTitle>
            <DialogContent>
              <DialogContentText>
                This is a {size} dialog with a title, some content and two
                action buttons.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button variant="outlined">Cancel</Button>
              <Button>Confirm</Button>
            </DialogActions>
          </Dialog>
        </section>
      ))}
    </Stack>
  )
}

// Moved by its title, on desktop: a full screen dialog does not move
export const Draggable: Story = {
  args: { size: 'medium', draggable: true },
  render: args => <OpenableDialog {...args} />
}

// Another app in an iframe, whose header the page cannot grab: the dialog
// moves by a handle above it
const FramedDialog: React.FC<DialogProps> = props => (
  <Dialog aria-label="Framed app" {...props}>
    <DialogDragHandle>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', p: 0.5 }}>
        <IconButton
          aria-label="Close"
          size="small"
          onClick={event => props.onClose?.(event, 'backdropClick')}
        >
          <Icon icon={CrossMedium} />
        </IconButton>
      </Stack>
    </DialogDragHandle>
    <iframe
      title="Framed app"
      srcDoc="<p style='font-family: sans-serif; padding: 16px'>The page gets no pointer event from this iframe.</p>"
      style={{ border: 0, height: 240 }}
    />
  </Dialog>
)

const OpenableFramedDialog: React.FC<DialogProps> = props => {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Toggle modal</Button>
      <FramedDialog {...props} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export const DragHandle: Story = {
  args: { size: 'medium', draggable: true },
  render: args => <OpenableFramedDialog {...args} />
}

// Like the composer of Twake Mail: a form that takes the pointer and the keys,
// and scrolls
const FORM_APP = `
  <style>
    body { font: 14px sans-serif; margin: 0; background: #fff }
    header {
      display: flex; align-items: center; justify-content: space-between;
      height: 48px; padding: 0 8px 0 16px; box-sizing: border-box;
      font-weight: 600
    }
    header button { width: 32px; height: 32px; border: 0; background: none }
    form { display: grid; gap: 12px; padding: 16px }
    input, textarea { font: inherit; padding: 8px }
    textarea { height: 480px }
  </style>
  <header>
    New message (header of the framed app)
    <button aria-label="Close" onclick="parent.postMessage('close', '*')">✕</button>
  </header>
  <form onsubmit="return false">
    <input placeholder="To">
    <input placeholder="Subject">
    <textarea placeholder="Type, select text, scroll"></textarea>
  </form>`

const iframeGrips = {
  // Nothing to see: laid over the header of the framed app, but its buttons
  'its own header (invisible handle)': (
    <DialogDragHandle
      style={{ position: 'absolute', top: 0, left: 0, right: 48, height: 48 }}
    />
  ),
  'a drag handle': (
    <DialogDragHandle>
      <Stack sx={{ alignItems: 'center', p: 1 }}>Drag handle</Stack>
    </DialogDragHandle>
  ),
  'a title': <DialogTitle>Dialog title</DialogTitle>
}

const OpenableIframes: React.FC<DialogProps> = props => {
  const [opened, setOpened] = React.useState<keyof typeof iframeGrips | null>(
    null
  )

  React.useEffect(() => {
    const closeOnMessage = ({ data }: MessageEvent): void => {
      if (data === 'close') setOpened(null)
    }
    window.addEventListener('message', closeOnMessage)
    return (): void => window.removeEventListener('message', closeOnMessage)
  }, [])

  return (
    <Stack spacing={1}>
      {Object.keys(iframeGrips).map(grip => (
        <Button
          key={grip}
          onClick={() => setOpened(grip as keyof typeof iframeGrips)}
        >
          Iframe with {grip}
        </Button>
      ))}
      <Dialog
        aria-label="Framed app"
        {...props}
        open={opened !== null}
        onClose={() => setOpened(null)}
      >
        {opened && iframeGrips[opened]}
        <iframe
          title="Framed app"
          srcDoc={FORM_APP}
          style={{ border: 0, height: 400 }}
        />
      </Dialog>
    </Stack>
  )
}

export const Iframes: Story = {
  args: { size: 'large', draggable: true },
  render: args => <OpenableIframes {...args} />
}

// Visual Regression - a draggable dialog, by its title or by a handle
export const DraggableScreenshot: Story = {
  tags: ['argos'],
  render: () => (
    <Stack spacing={4}>
      <section>
        <h3 style={{ marginBottom: '12px' }}>By its title</h3>
        <Dialog {...staticProps} draggable fullScreen={false}>
          <DialogTitle>Dialog Title</DialogTitle>
          <DialogContent>
            <DialogContentText>
              This dialog moves when its title is dragged.
            </DialogContentText>
          </DialogContent>
        </Dialog>
      </section>
      <section>
        <h3 style={{ marginBottom: '12px' }}>By a handle</h3>
        <FramedDialog {...staticProps} draggable fullScreen={false} />
      </section>
    </Stack>
  )
}
