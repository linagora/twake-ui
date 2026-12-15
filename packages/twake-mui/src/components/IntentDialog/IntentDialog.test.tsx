// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { I18n } from 'twake-i18n'

import IntentDialog, { IntentDialogProps, IntentStartOptions } from './index.js'
import { theme } from '../../lib/theme.js'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** A service started by a fake cozy-interapp: the test plays its messages */
const makeService = () => {
  const service = {
    options: null as IntentStartOptions | null,
    resolve: (_document: unknown): void => undefined,
    reject: (_error: Error): void => undefined,
    stop: vi.fn(),
    create: vi.fn()
  }
  service.create.mockImplementation(() => ({
    start: (element: HTMLElement, options: IntentStartOptions) => {
      service.options = options
      const iframe = element.ownerDocument.createElement('iframe')
      iframe.title = options.title
      element.appendChild(iframe)
      const started = new Promise((resolve, reject) => {
        service.resolve = resolve
        service.reject = reject
      })
      return Object.assign(started, { stop: service.stop })
    }
  }))
  return service
}

type Service = ReturnType<typeof makeService>

const renderDialog = (
  service: Service,
  props: Partial<IntentDialogProps> = {}
) => {
  const onComplete = vi.fn()
  const onClose = vi.fn()
  const element = (extra: Partial<IntentDialogProps> = {}) => (
    <ThemeProvider theme={theme}>
      <I18n lang="en" dictRequire={() => ({})}>
        <IntentDialog
          open
          action="CREATE"
          type="io.cozy.mails"
          data={{ to: ['alice@example.com'] }}
          title="New message"
          create={service.create}
          onComplete={onComplete}
          onClose={onClose}
          {...props}
          {...extra}
        />
      </I18n>
    </ThemeProvider>
  )
  const { rerender } = render(element())
  return {
    onComplete,
    onClose,
    rerender: (extra: Partial<IntentDialogProps>) => rerender(element(extra))
  }
}

const play = (callback: () => void): void => act(callback)

const clickBeside = (): void => {
  const container = screen
    .getByRole('dialog')
    .closest<HTMLElement>('.MuiDialog-container')!
  fireEvent.mouseDown(container)
  fireEvent.click(container)
}

const settle = async (callback: () => void): Promise<void> => {
  await act(async () => {
    callback()
    await Promise.resolve()
  })
}

describe('IntentDialog', () => {
  it('starts the intent once, with its data, and names the dialog and its frame', () => {
    const service = makeService()
    const { rerender } = renderDialog(service)
    rerender({ data: { to: ['alice@example.com'] } })

    expect(service.create).toHaveBeenCalledTimes(1)
    expect(service.create).toHaveBeenCalledWith('CREATE', 'io.cozy.mails', {
      to: ['alice@example.com']
    })
    expect(screen.queryByRole('dialog', { name: 'New message' })).not.toBe(null)
    expect(service.options?.title).toBe('New message')
  })

  it('shows a loading state until the service is ready to use', () => {
    const service = makeService()
    renderDialog(service)

    expect(screen.queryByRole('status')).not.toBe(null)
    expect(service.options?.focus).toBe(false)

    play(() => service.options?.onReadyToUse())

    expect(screen.queryByRole('status')).toBe(null)
  })

  it('keeps the paper props the app gives as a function', () => {
    const onKeyDown = vi.fn()
    renderDialog(makeService(), { slotProps: { paper: () => ({ onKeyDown }) } })

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'a' })

    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })

  it('lets the service forbid closing', () => {
    const service = makeService()
    const { onClose } = renderDialog(service)
    play(() => service.options?.onHideCross())

    expect(screen.queryByRole('button', { name: 'Close' })).toBe(null)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    clickBeside()
    expect(onClose).not.toHaveBeenCalled()

    play(() => service.options?.onShowCross())
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    clickBeside()
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('leaves the close button to a service that draws its own, once ready', () => {
    const service = makeService()
    renderDialog(service, { showCloseButton: false })

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBe(null)
    play(() => service.options?.onReadyToUse())
    expect(screen.queryByRole('button', { name: 'Close' })).toBe(null)
  })

  it('keeps its close button over the loading view of such a service', () => {
    renderDialog(makeService(), {
      showCloseButton: false,
      loadingView: <button type="button">Close the skeleton</button>
    })

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBe(null)
    expect(screen.queryByRole('button', { name: 'Close the skeleton' })).toBe(
      null
    )
  })

  it('hands over the document the service ends with', async () => {
    const service = makeService()
    const { onComplete, onClose } = renderDialog(service)

    await settle(() => service.resolve({ status: 'sent' }))

    expect(onComplete).toHaveBeenCalledWith({ status: 'sent' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it.each([
    ['cancels', null],
    ['ends without a document', undefined]
  ])('closes when the service %s', async (_case, document) => {
    const service = makeService()
    const { onComplete, onClose } = renderDialog(service)

    await settle(() => service.resolve(document))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('offers the page of the service in a new tab when the stack refuses the intent', async () => {
    const service = makeService()
    renderDialog(service, { fallbackUrl: 'https://mail.example.com/compose' })

    await settle(() => service.reject(new Error('Unable to find a service')))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('This app cannot be opened here.')
    const link = screen.getByRole('link', { name: 'Open in a new tab' })
    expect(link.getAttribute('href')).toBe('https://mail.example.com/compose')
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('starts the intent again on retry', async () => {
    const service = makeService()
    renderDialog(service)
    await settle(() => service.reject(new Error('The service threw')))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(service.create).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('alert')).toBe(null)
    expect(screen.queryByRole('status')).not.toBe(null)
  })

  it('fails when the service is not ready to use within 30 seconds', () => {
    vi.useFakeTimers()
    const service = makeService()
    renderDialog(service)

    play(() => vi.advanceTimersByTime(29_999))
    expect(screen.queryByRole('alert')).toBe(null)

    play(() => vi.advanceTimersByTime(1))
    expect(screen.queryByRole('alert')).not.toBe(null)
    expect(service.stop).toHaveBeenCalled()
    expect(screen.queryByRole('link')).toBe(null)
  })

  it('stops the intent on close and ignores what the service says after', async () => {
    const service = makeService()
    const { onComplete, rerender } = renderDialog(service)

    rerender({ open: false })
    expect(service.stop).toHaveBeenCalled()

    await settle(() => service.resolve({ status: 'sent' }))
    expect(onComplete).not.toHaveBeenCalled()
  })
})
