import { Stack, Typography } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'

import Button from '../Button/index.js'
import IntentDialog, { IntentCreate, IntentStartOptions } from './index.js'

const noop = (): void => undefined

const SERVICE_PAGE = `<!doctype html>
<body style="margin:0;font:16px sans-serif">
  <div style="padding:16px;display:flex;flex-direction:column;gap:16px">
    <strong>New message</strong>
    <span>To: alice@example.com</span>
    <span>Subject: Meeting notes</span>
    <div style="display:flex;gap:8px">
      <button id="send">Send</button>
      <button id="cancel">Cancel</button>
    </div>
  </div>
</body>`

type Behaviour = 'ready' | 'failed'

/**
 * Stands for cozy-interapp: frames a page of the same origin, which says it
 * is ready to use once loaded and ends the intent from its buttons
 */
const makeFakeIntent =
  (behaviour: Behaviour): IntentCreate =>
  (): ReturnType<IntentCreate> => ({
    start: (
      element: HTMLElement,
      options: IntentStartOptions
    ): Promise<unknown> & { stop: () => void } => {
      const iframe = element.ownerDocument.createElement('iframe')
      iframe.title = options.title
      iframe.srcdoc = SERVICE_PAGE
      element.appendChild(iframe)
      const started = new Promise((resolve, reject) => {
        if (behaviour === 'failed') {
          reject(new Error('Unable to find a service'))
          return
        }
        iframe.addEventListener('load', () => {
          const page = iframe.contentDocument
          page
            ?.getElementById('send')
            ?.addEventListener('click', () => resolve({ status: 'sent' }))
          page
            ?.getElementById('cancel')
            ?.addEventListener('click', () => resolve(null))
          options.onReadyToUse()
        })
      })
      return Object.assign(started, { stop: () => iframe.remove() })
    }
  })

const screenshotProps = {
  open: true,
  action: 'CREATE',
  type: 'io.cozy.mails',
  title: 'New message',
  onComplete: noop,
  onClose: noop
}

const meta: Meta<typeof IntentDialog> = {
  title: 'IntentDialog',
  component: IntentDialog,
  parameters: { layout: 'centered' },
  tags: ['autodocs']
}

export default meta
type Story = StoryObj<typeof IntentDialog>

const Opener = (): React.ReactElement => {
  const [behaviour, setBehaviour] = useState<Behaviour | null>(null)
  const [result, setResult] = useState('')

  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <Button onClick={() => setBehaviour('ready')}>Write a message</Button>
      <Button onClick={() => setBehaviour('failed')}>
        Write a message, no app serves the intent
      </Button>
      <Typography>{result}</Typography>
      {behaviour && (
        <IntentDialog
          open
          action="CREATE"
          type="io.cozy.mails"
          data={{ to: ['alice@example.com'] }}
          title="New message"
          create={makeFakeIntent(behaviour)}
          fallbackUrl="https://mail.example.com/compose"
          onComplete={document => {
            setResult(JSON.stringify(document))
            setBehaviour(null)
          }}
          onClose={() => {
            setResult('Closed')
            setBehaviour(null)
          }}
        />
      )}
    </Stack>
  )
}

export const Default: Story = {
  render: () => <Opener />
}

// Visual Regression - one story per state, since each one covers the screen
export const ReadyScreenshot: Story = {
  tags: ['argos'],
  parameters: { layout: 'fullscreen' },
  render: () => (
    <IntentDialog {...screenshotProps} create={makeFakeIntent('ready')} />
  )
}

export const FailedScreenshot: Story = {
  tags: ['argos'],
  parameters: { layout: 'fullscreen' },
  render: () => (
    <IntentDialog
      {...screenshotProps}
      create={makeFakeIntent('failed')}
      fallbackUrl="https://mail.example.com/compose"
    />
  )
}
