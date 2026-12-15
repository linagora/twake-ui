import { ThemeProvider } from '@mui/material'
import { act, cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { I18n } from 'twake-i18n'

import IntentDialog, {
  IntentCreate,
  IntentSize,
  IntentStartOptions
} from '../../src/components/IntentDialog'
import { theme } from '../../src/lib/theme'
import '@linagora/twake-css/dist/utils.css'

// Real Chromium: the paper must wrap the box sized as the service asks

afterEach(cleanup)

/** Frames a page that asks for `size` by cozy-interapp's `resize` */
const makeCreate =
  (
    size: IntentSize,
    service: { options?: IntentStartOptions } = {}
  ): IntentCreate =>
  () => ({
    start: (element, options) => {
      service.options = options
      const iframe = element.ownerDocument.createElement('iframe')
      iframe.title = options.title
      element.appendChild(iframe)
      if (Object.keys(size).length > 0) options.onResize({ dimensions: size })
      return Object.assign(new Promise(() => undefined), {
        stop: () => iframe.remove()
      })
    }
  })

const dialog = (
  create: IntentCreate,
  action = 'CREATE'
): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <I18n lang="en" dictRequire={() => ({})}>
      <IntentDialog
        open
        action={action}
        type="io.cozy.events"
        title="New event"
        create={create}
        onComplete={() => undefined}
        onClose={() => undefined}
      />
    </I18n>
  </ThemeProvider>
)

const paperRect = (): DOMRect =>
  screen.getByRole('dialog').getBoundingClientRect()

describe('IntentDialog', () => {
  it('wraps the size the service asks for', async () => {
    await page.viewport(1280, 900)
    render(dialog(makeCreate({ width: 570, height: 680 })))

    await expect.poll(() => paperRect().width).toBe(570)
    await expect.poll(() => paperRect().height).toBe(680)
  })

  it('keeps a smaller maximum the service asks for', async () => {
    await page.viewport(1280, 900)
    render(dialog(makeCreate({ maxWidth: 570, maxHeight: 680 })))

    await expect.poll(() => paperRect().width).toBe(570)
    await expect.poll(() => paperRect().height).toBe(680)
  })

  it('never gets larger than the screen', async () => {
    await page.viewport(1280, 900)
    render(dialog(makeCreate({ width: 3000, height: 3000 })))

    await expect.poll(() => paperRect().width).toBe(1280 - 32)
    await expect.poll(() => paperRect().height).toBe(900 - 32)
  })

  it('fills a phone screen whatever the service asks for', async () => {
    await page.viewport(375, 800)
    render(dialog(makeCreate({ width: 570, height: 680 })))

    await expect.poll(() => paperRect().width).toBe(375)
    await expect
      .poll(() => screen.getByTitle('New event').getBoundingClientRect().height)
      .toBe(800)
  })

  it('keeps each size of successive resizes', async () => {
    await page.viewport(1280, 900)
    const service: { options?: IntentStartOptions } = {}
    render(dialog(makeCreate({}, service)))

    act(() => service.options?.onResize({ dimensions: { width: 570 } }))
    act(() => service.options?.onResize({ dimensions: { height: 400 } }))

    await expect.poll(() => paperRect().height).toBe(400)
    expect(paperRect().width).toBe(570)
  })

  it('gives the next intent the default size', async () => {
    await page.viewport(1280, 900)
    const { rerender } = render(dialog(makeCreate({ width: 570 })))
    await expect.poll(() => paperRect().width).toBe(570)

    rerender(dialog(makeCreate({}), 'OPEN'))

    await expect.poll(() => paperRect().width).toBe(900)
  })

  it('keeps the focus in the frame once the service is ready to use', async () => {
    await page.viewport(1280, 900)
    const service: { options?: IntentStartOptions } = {}
    render(dialog(makeCreate({}, service)))

    act(() => service.options?.onReadyToUse())

    await expect
      .poll(() => document.activeElement)
      .toBe(screen.getByTitle('New event'))
  })
})
