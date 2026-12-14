import {
  Badge,
  IconButton,
  ListItemAvatar,
  Stack,
  Typography
} from '@mui/material'
import React from 'react'

import { Archive, Email, EmailOpen, Icon } from '@linagora/twake-icons'
import { useExtendI18n, useI18n } from 'twake-i18n'

import Button from '../Button/index.js'
import ListItem from '../ListItem/index.js'
import ListItemButton from '../ListItemButton/index.js'
import ListItemText from '../ListItemText/index.js'
import MemberAvatar from '../MemberRow/MemberAvatar.js'
import { locales } from './locales/index.js'

const HOVER_ACTIONS_CLASS_NAME = 'hoverActions'
const AVATAR_CORNER_CLASS_NAME = 'avatarCorner'
const DOT_AFTER_TEXT_CLASS_NAME = 'dotAfterText'

export interface NotificationAction {
  id: string
  label: string
}

export interface NotificationActionState {
  id: string
  state: 'pending' | 'done' | 'refused' | 'failed'
}

export interface NotificationItemProps {
  /** Wrap the actor and the object in `<strong>`, the rest reads as secondary text */
  title: React.ReactNode
  /** First lines of the content, cut after two lines */
  preview?: string
  /** Time already formatted, such as "10m" */
  time: string
  unread?: boolean
  /** With an avatar, `appIcon` sits on it as a badge; without one, it takes its place */
  initials?: string
  avatarUrl?: string
  /** Icon of the sending app, about 16px wide */
  appIcon?: React.ReactNode
  /** One or two buttons answering on the spot */
  actions?: NotificationAction[]
  /** The action that ran, absent until one does */
  action?: NotificationActionState
  /** Redirection, called by a click on the line and by "Open" after a failed action */
  onClick: () => void
  onAction?: (actionId: string) => void
  onToggleRead?: () => void
  onArchive?: () => void
}

/** One line of the notification panel */
const NotificationItem = ({
  title,
  preview,
  time,
  unread = false,
  initials,
  avatarUrl,
  appIcon,
  actions = [],
  action,
  onClick,
  onAction,
  onToggleRead,
  onArchive
}: NotificationItemProps): React.JSX.Element => {
  useExtendI18n(locales)
  const { t } = useI18n()

  const hasAvatar = initials !== undefined || avatarUrl !== undefined
  const state = action?.state
  const isPending = state === 'pending'
  const hasActions = actions.length > 0 && (state === undefined || isPending)
  const hasOutcome = state !== undefined && !isPending
  const hasRowBelow = hasActions || hasOutcome
  const hoverButtonCount = [onToggleRead, onArchive].filter(
    handler => handler !== undefined
  ).length

  return (
    <ListItem
      disablePadding
      data-testid="notification-item"
      sx={theme => ({
        flexDirection: 'column',
        alignItems: 'stretch',
        '&:hover': { backgroundColor: theme.vars.palette.action.hover },
        [`& .${HOVER_ACTIONS_CLASS_NAME}`]: { opacity: 0 },
        [`&:hover .${HOVER_ACTIONS_CLASS_NAME}, &:focus-within .${HOVER_ACTIONS_CLASS_NAME}`]:
          { opacity: 1 },
        '@media (hover: none)': {
          [`& .${HOVER_ACTIONS_CLASS_NAME}`]: { opacity: 1 }
        }
      })}
    >
      <ListItemButton
        alignItems="flex-start"
        ellipsis={false}
        sx={{
          '&:hover': { backgroundColor: 'transparent' },
          '&&': {
            ...(hoverButtonCount > 0 && { pr: hoverButtonCount * 5 + 1 }),
            ...(hasRowBelow && { pb: 0 })
          }
        }}
        onClick={onClick}
      >
        <ListItemAvatar>
          {hasAvatar ? (
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={appIcon}
              invisible={appIcon === undefined}
              slotProps={{ badge: { className: AVATAR_CORNER_CLASS_NAME } }}
            >
              <MemberAvatar
                size="m"
                initials={initials}
                avatarUrl={avatarUrl}
              />
            </Badge>
          ) : (
            appIcon
          )}
        </ListItemAvatar>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <ListItemText
            ellipsis={false}
            primary={title}
            secondary={preview}
            slotProps={{
              primary: {
                sx: theme => ({
                  color: theme.vars.palette.text.secondary,
                  '& strong': {
                    color: theme.vars.palette.text.primary,
                    fontWeight: theme.typography.fontWeightMedium
                  }
                })
              },
              secondary: {
                variant: 'body2',
                sx: {
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }
              }
            }}
          />
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Badge
              variant="dot"
              color="primary"
              invisible={!unread}
              slotProps={{
                badge: {
                  role: 'img',
                  // MUI hides the badge from assistive technologies
                  'aria-hidden': !unread,
                  'aria-label': t('NotificationItem.unread')
                }
              }}
              className={DOT_AFTER_TEXT_CLASS_NAME}
            >
              <Typography component="span" variant="caption">
                {time}
              </Typography>
            </Badge>
          </Stack>
        </Stack>
      </ListItemButton>
      {hasActions && (
        <Stack direction="row" spacing={1} sx={{ pl: 11, pr: 2, pb: 1 }}>
          {actions.map((item, index) => (
            <Button
              key={item.id}
              size="small"
              variant={index === 0 ? 'contained' : 'outlined'}
              disabled={state === 'pending'}
              loading={state === 'pending' && action?.id === item.id}
              onClick={() => onAction?.(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
      )}
      {/* Mounted before the outcome, or it is not announced */}
      <div role="status">
        {hasOutcome && (
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', pl: 11, pr: 2, pb: 1 }}
          >
            <Typography variant="body2" color="text.secondary">
              {t(`NotificationItem.${state}`)}
            </Typography>
            {state === 'failed' && (
              <Button size="small" variant="text" onClick={onClick}>
                {t('NotificationItem.open')}
              </Button>
            )}
          </Stack>
        )}
      </div>
      {hoverButtonCount > 0 && (
        <Stack
          className={HOVER_ACTIONS_CLASS_NAME}
          direction="row"
          sx={theme => ({
            position: 'absolute',
            top: theme.spacing(0.5),
            right: theme.spacing(1)
          })}
        >
          {onToggleRead !== undefined && (
            <IconButton
              size="small"
              aria-label={t(
                unread
                  ? 'NotificationItem.markAsRead'
                  : 'NotificationItem.markAsUnread'
              )}
              onClick={onToggleRead}
            >
              <Icon icon={unread ? EmailOpen : Email} aria-hidden />
            </IconButton>
          )}
          {onArchive !== undefined && (
            <IconButton
              size="small"
              aria-label={t('NotificationItem.archive')}
              onClick={onArchive}
            >
              <Icon icon={Archive} aria-hidden />
            </IconButton>
          )}
        </Stack>
      )}
    </ListItem>
  )
}

export default NotificationItem
