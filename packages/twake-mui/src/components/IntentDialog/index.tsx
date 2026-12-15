import { Box, CircularProgress, Typography } from '@mui/material'
import { mergeSlotProps } from '@mui/material/utils'
import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from 'react'

import minilog from 'cozy-minilog'
import { useExtendI18n, useI18n } from 'twake-i18n'

import Button from '../Button/index.js'
import Dialog, { DialogProps } from '../Dialog/index.js'
import DialogCloseButton from '../Dialogs/DialogCloseButton.js'
import { locales } from './locales/index.js'

const logger: { warn: (...args: unknown[]) => void } = minilog(
  'twake-mui/IntentDialog'
)

/** The sizes a service asks for by `resize`, in pixels */
export interface IntentSize {
  width?: number
  height?: number
  maxWidth?: number
  maxHeight?: number
}

/** The options of cozy-interapp's `start` that the dialog uses */
export interface IntentStartOptions {
  title: string
  focus: boolean
  onReadyToUse: () => void
  onHideCross: () => void
  onShowCross: () => void
  onResize: (resize: { dimensions: IntentSize }) => void
}

/**
 * `create` of an `Intents` of cozy-interapp 0.24.1 or later:
 * `new Intents({ client }).create`. Versions before 0.23.0 ignore `title`,
 * `focus` and `onResize`, and 0.23.0 and 0.24.0 give `onResize` the sizes
 * as the service sent them, not as numbers
 */
export type IntentCreate = (
  action: string,
  type: string,
  data?: Record<string, unknown>
) => {
  start: (
    element: HTMLElement,
    options: IntentStartOptions
  ) => Promise<unknown> & { stop: () => void }
}

export interface IntentDialogProps extends Omit<
  DialogProps,
  'open' | 'title' | 'children' | 'onClose' | 'size' | 'maxWidth'
> {
  open: boolean
  /** Action of the intent, `PICK`, `CREATE`, `OPEN`… */
  action: string
  /** Doctype or mime type the intent acts on */
  type: string
  /** Given to the service once, when it starts */
  data?: Record<string, unknown>
  /** Names the dialog and its frame for screen readers; the service shows its own header */
  title: string
  create: IntentCreate
  /**
   * The close button of the dialog once the service is ready. Set it to false
   * when the service shows its own, so that there is only one
   */
  showCloseButton?: boolean
  /**
   * Drawn while the service loads instead of a progress indicator, e.g. its
   * skeleton; decorative, hidden from assistive technologies
   */
  loadingView?: React.ReactNode
  /** Page of the service, offered in a new tab when the intent fails */
  fallbackUrl?: string
  /**
   * The service ended the intent with this document. Its frame is gone: close
   * the dialog here
   */
  onComplete: (document: unknown) => void
  /** Closed by the user, or ended by the service without a document */
  onClose: () => void
}

type Status = 'loading' | 'ready' | 'failed'

// A service that never says it is ready to use (app missing, signed out,
// unreachable) would leave the dialog loading forever
const READY_TIMEOUT = 30_000

const DEFAULT_SIZE = { width: 900, height: 800 }

/**
 * Paper as large as the box of the service, never larger than the screen.
 * Twice the class: the theme caps a `full` paper with `&.full`
 */
const PAPER_SX = {
  '&&:not(.MuiDialog-paperFullScreen)': {
    m: 2,
    width: 'auto',
    maxWidth: 'calc(100% - 32px)',
    maxHeight: 'calc(100% - 32px)'
  }
} as const

const FRAME_SX = {
  position: 'relative',
  minHeight: 0,
  maxWidth: '100%',
  maxHeight: '100%',
  '.MuiDialog-paperFullScreen > &': {
    flex: 1,
    width: 'auto',
    height: 'auto',
    maxWidth: 'none',
    maxHeight: 'none'
  },
  '& iframe': { display: 'block', width: '100%', height: '100%', border: 0 }
} as const

const OVERLAY_SX = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  p: 3,
  bgcolor: 'background.paper',
  textAlign: 'center'
} as const

const LOADING_VIEW_SX = { position: 'absolute', inset: 0 } as const

const ACTIONS_SX = { display: 'flex', gap: 1 } as const

// The paper takes the width of the box: a percentage there would refer back
// to it, so the maximum the service asks for bounds the size itself
const bounded = (size: number, max: number | undefined): number =>
  Math.min(size, max ?? Infinity)

/**
 * A dialog that frames the app serving an intent of cozy-interapp. It shows
 * a loading state until the service calls `notifyReadyToUse`, then moves the
 * focus into it. The service may forbid closing (`hideCross`). When the
 * intent fails (no app serves it, the service throws, or it is not ready
 * within 30 seconds), the dialog says so and offers to retry, and
 * `fallbackUrl` when given.
 */
const IntentDialog = ({
  open,
  action,
  type,
  data,
  title,
  create,
  showCloseButton = true,
  loadingView,
  fallbackUrl,
  onComplete,
  onClose,
  slotProps,
  ...props
}: IntentDialogProps): React.ReactElement => {
  useExtendI18n(locales)
  const { t } = useI18n()
  const titleId = useId()
  const [container, setContainer] = useState<HTMLElement | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [isClosable, setIsClosable] = useState(true)
  const [size, setSize] = useState<IntentSize>({})
  const [attempt, setAttempt] = useState(0)
  // Read when the intent starts: a new `data` object on each render of the
  // app must not create another intent
  const latest = useRef({ data, title, create, onComplete, onClose })
  useLayoutEffect(() => {
    latest.current = { data, title, create, onComplete, onClose }
  })

  useEffect(() => {
    if (!open || !container) return
    let isActive = true
    let started: ReturnType<ReturnType<IntentCreate>['start']> | null = null
    const fail = (error?: unknown): void => {
      if (!isActive) return
      isActive = false
      clearTimeout(timer)
      started?.stop()
      logger.warn('The intent failed', error)
      setStatus('failed')
    }
    const timer = setTimeout(
      () => fail(new Error('The intent service was not ready to use in time')),
      READY_TIMEOUT
    )

    const run = async (): Promise<void> => {
      let document: unknown
      try {
        started = latest.current
          .create(action, type, latest.current.data)
          .start(container, {
            title: latest.current.title,
            focus: false,
            onReadyToUse: () => {
              if (!isActive) return
              clearTimeout(timer)
              setStatus('ready')
            },
            onHideCross: () => {
              if (isActive) setIsClosable(false)
            },
            onShowCross: () => {
              if (isActive) setIsClosable(true)
            },
            onResize: ({ dimensions }) => {
              if (isActive)
                setSize(previous => ({ ...previous, ...dimensions }))
            }
          })
        document = await started
      } catch (error) {
        fail(error)
        return
      }
      if (!isActive) return
      isActive = false
      clearTimeout(timer)
      // cancel() gives null, terminate() without a document undefined
      if (document === null || document === undefined) latest.current.onClose()
      else latest.current.onComplete(document)
    }
    void run()

    return (): void => {
      isActive = false
      clearTimeout(timer)
      started?.stop()
      setStatus('loading')
      setIsClosable(true)
      setSize({})
    }
  }, [open, container, action, type, attempt])

  useEffect(() => {
    if (status === 'ready') container?.querySelector('iframe')?.focus()
  }, [status, container])

  const canClose = isClosable || status === 'failed'
  const hasFallbackUrl = Boolean(fallbackUrl)
  const width = bounded(size.width ?? DEFAULT_SIZE.width, size.maxWidth)
  const height = bounded(size.height ?? DEFAULT_SIZE.height, size.maxHeight)

  return (
    <Dialog
      aria-labelledby={titleId}
      {...props}
      open={open}
      onClose={canClose ? onClose : undefined}
      size="full"
      maxWidth={false}
      slotProps={{
        ...slotProps,
        paper: mergeSlotProps(slotProps?.paper, { sx: PAPER_SX })
      }}
    >
      <h2 id={titleId} className="u-visuallyhidden">
        {title}
      </h2>
      <Box
        ref={setContainer}
        sx={{ width, height, ...FRAME_SX }}
        aria-busy={status === 'loading'}
      >
        {open &&
          status === 'loading' &&
          (loadingView ? (
            <Box sx={OVERLAY_SX} role="status">
              <span className="u-visuallyhidden">
                {t('IntentDialog.loading')}
              </span>
              <Box aria-hidden="true" sx={LOADING_VIEW_SX}>
                {loadingView}
              </Box>
            </Box>
          ) : (
            <Box sx={OVERLAY_SX} role="status">
              <CircularProgress aria-hidden="true" />
              <Typography>{t('IntentDialog.loading')}</Typography>
            </Box>
          ))}
        {open && status === 'failed' && (
          <Box sx={OVERLAY_SX} role="alert">
            <Typography>{t('IntentDialog.unavailable')}</Typography>
            <Box sx={ACTIONS_SX}>
              <Button
                variant={hasFallbackUrl ? 'secondary' : 'primary'}
                onClick={() => setAttempt(count => count + 1)}
              >
                {t('IntentDialog.retry')}
              </Button>
              {hasFallbackUrl && (
                <Button
                  variant="primary"
                  component="a"
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                >
                  {t('IntentDialog.openInNewTab')}
                </Button>
              )}
            </Box>
          </Box>
        )}
        {canClose && (showCloseButton || status !== 'ready') && (
          <DialogCloseButton onClick={onClose} />
        )}
      </Box>
    </Dialog>
  )
}

export default IntentDialog
