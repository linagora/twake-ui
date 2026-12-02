import {
  CircularProgress,
  IconButton,
  IconButtonProps,
  Tooltip
} from '@mui/material'
import React from 'react'

import { AddToCloud, CheckCircle, Icon } from '@linagora/twake-icons'
import { useExtendI18n, useI18n } from 'twake-i18n'

import de from './locales/de.json' with { type: 'json' }
import en from './locales/en.json' with { type: 'json' }
import es from './locales/es.json' with { type: 'json' }
import fr from './locales/fr.json' with { type: 'json' }
import it from './locales/it.json' with { type: 'json' }
import ru from './locales/ru.json' with { type: 'json' }
import vi from './locales/vi.json' with { type: 'json' }

const locales = { de, en, es, fr, it, ru, vi }

export type SaveToDriveStatus = 'idle' | 'saving' | 'saved'

export interface SaveToDriveButtonProps extends Omit<
  IconButtonProps,
  'children' | 'onClick' | 'loading'
> {
  status: SaveToDriveStatus
  onSave: (event: React.MouseEvent<HTMLButtonElement>) => void
  /** Without it, `saved` is an inert button */
  onOpen?: (event: React.MouseEvent<HTMLButtonElement>) => void
}

const SaveToDriveButton = ({
  status,
  size = 'xsmall',
  onSave,
  onOpen,
  ...props
}: SaveToDriveButtonProps): React.ReactElement => {
  useExtendI18n(locales)
  const { t } = useI18n()
  const isOpenable = status === 'saved' && onOpen !== undefined
  const isInert = status !== 'idle' && !isOpenable
  const label = t(
    isOpenable ? 'SaveToDriveButton.open' : `SaveToDriveButton.${status}`
  )
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    if (isInert) {
      // An inert button must not trigger a clickable parent either
      event.stopPropagation()
    } else if (status === 'idle') onSave(event)
    else onOpen?.(event)
  }

  return (
    <>
      <Tooltip title={label}>
        {/* MUI's `loading` sets `disabled`, which drops the focus while it saves */}
        <IconButton
          aria-label={label}
          aria-disabled={isInert ? true : undefined}
          color={status === 'saved' ? 'success' : 'default'}
          size={size}
          {...props}
          onClick={handleClick}
        >
          {status === 'saving' ? (
            <CircularProgress size={18} aria-hidden="true" />
          ) : (
            <Icon
              icon={status === 'saved' ? CheckCircle : AddToCloud}
              size={status === 'saved' ? 18 : 16}
            />
          )}
        </IconButton>
      </Tooltip>
      {/* Mounted from the first render: a region created with its message may not be announced */}
      <span className="u-visuallyhidden" role="status">
        {status === 'saved' ? t('SaveToDriveButton.saved') : ''}
      </span>
    </>
  )
}

export default SaveToDriveButton
