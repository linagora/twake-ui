import {
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography
} from '@mui/material'
import React, { useId, useRef, useState } from 'react'

import { useExtendI18n, useI18n } from 'twake-i18n'

import Button from '../Button/index.js'
import Dialog from '../Dialog/index.js'
import { locales } from './locales/index.js'

export interface PersonalizeStep {
  /** Never reused: a step seen under this id never shows again */
  id: string
  title: string
  /** Under the step counter: what the step offers */
  description: string
  content: React.ReactNode
  /**
   * Leaving the step by Next, Done or Escape, not Back. Escape also runs it for
   * the steps shown after this one
   */
  onLeave?: () => void
}

export interface PersonalizeDialogProps {
  title: string
  /** The steps the app offers here, in their order */
  steps: readonly PersonalizeStep[]
  /** The ids seen before; null while unknown */
  seen: readonly string[] | null
  /** Escape closes the dialog as Done does */
  closeOnEscape?: boolean
  /** Moved by its title, as `Dialog` */
  draggable?: boolean
  'data-testid'?: string
  /** On close, with every id seen: the ones before and the steps shown */
  onSeen: (seen: string[]) => void
}

/** Walks the user through the steps not seen yet, one at a time */
const PersonalizeDialog = ({
  title,
  steps,
  seen,
  closeOnEscape = false,
  draggable,
  'data-testid': testId,
  onSeen
}: PersonalizeDialogProps): React.JSX.Element | null => {
  useExtendI18n(locales)
  const { t } = useI18n()
  const titleId = useId()
  const descriptionId = useId()
  const nextRef = useRef<HTMLButtonElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  // The latest version of each step, kept once the app no longer offers it
  const latestSteps = useRef(new Map<string, PersonalizeStep>())
  steps.forEach(step => latestSteps.current.set(step.id, step))
  const [openIds, setOpenIds] = useState<readonly string[] | null>(null)
  const [index, setIndex] = useState(0)
  const [shownCount, setShownCount] = useState(1)

  const ids =
    openIds ??
    (seen === null
      ? []
      : steps.map(step => step.id).filter(id => !seen.includes(id)))
  if (openIds === null && ids.length > 0) setOpenIds(ids)
  const id = ids[index]
  const step = id === undefined ? undefined : latestSteps.current.get(id)
  if (step === undefined || seen === null) return null
  const isLast = index === ids.length - 1

  const goToStep = (nextIndex: number): void => {
    if (contentRef.current) contentRef.current.scrollTop = 0
    setIndex(nextIndex)
  }

  const close = (): void => {
    // The steps before this one ran theirs on Next
    ids
      .slice(index, shownCount)
      .forEach(shownId => latestSteps.current.get(shownId)?.onLeave?.())
    setOpenIds([])
    onSeen([...new Set([...seen, ...ids.slice(0, shownCount)])])
  }

  return (
    <Dialog
      open
      size="large"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-testid={testId}
      draggable={draggable}
      onClose={(_event, reason) => {
        if (reason === 'escapeKeyDown' && closeOnEscape) close()
      }}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent ref={contentRef}>
        <Stack spacing={1}>
          <Typography
            variant="body2"
            color="textSecondary"
            role="status"
            data-testid="personalize-step"
          >
            {t('PersonalizeDialog.step', {
              current: index + 1,
              total: ids.length
            })}
          </Typography>
          <DialogContentText id={descriptionId}>
            {step.description}
          </DialogContentText>
          <Typography variant="subtitle2" component="h3">
            {step.title}
          </Typography>
          <React.Fragment key={step.id}>{step.content}</React.Fragment>
        </Stack>
      </DialogContent>
      <DialogActions className="dialogActions">
        {index > 0 ? (
          <Button
            variant="text"
            data-testid="personalize-back"
            onClick={() => {
              goToStep(index - 1)
              nextRef.current?.focus()
            }}
          >
            {t('PersonalizeDialog.back')}
          </Button>
        ) : null}
        <Button
          ref={nextRef}
          variant="contained"
          data-testid={isLast ? 'personalize-done' : 'personalize-next'}
          onClick={event => {
            // The second click of a double click lands on the next step unread
            if (event.detail > 1) return
            if (isLast) {
              close()
              return
            }
            step.onLeave?.()
            goToStep(index + 1)
            setShownCount(Math.max(shownCount, index + 2))
          }}
        >
          {t(isLast ? 'PersonalizeDialog.done' : 'PersonalizeDialog.next')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PersonalizeDialog
