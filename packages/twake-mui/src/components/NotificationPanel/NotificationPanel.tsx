import { Box, IconButton, List, Stack, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'

import { CrossMedium, Dots, Filter, Icon } from '@linagora/twake-icons'
import { useExtendI18n, useI18n } from 'twake-i18n'

import Chip from '../Chip/index.js'
import ListSubheader from '../ListSubheader/index.js'
import NotificationItem, { NotificationItemProps } from './NotificationItem.js'
import { GROUP_KEYS, computeGroupKey, formatTime } from './helpers.js'
import { locales } from './locales/index.js'

export interface NotificationEntry extends Omit<
  NotificationItemProps,
  'time' | 'onClick' | 'onAction' | 'onToggleRead' | 'onArchive'
> {
  id: string
  /** Time of the last fact grouped in the notification */
  updatedAt: Date | string
}

export interface NotificationPanelProps {
  /** Newest first; the panel groups them by date, and counts the unread ones */
  notifications: NotificationEntry[]
  onClose: () => void
  onFilterClick?: React.MouseEventHandler<HTMLButtonElement>
  onMoreClick?: React.MouseEventHandler<HTMLButtonElement>
  onNotificationClick: (id: string) => void
  onAction?: (id: string, actionId: string) => void
  onToggleRead?: (id: string) => void
  onArchive?: (id: string) => void
}

/** Notifications of every Twake app, grouped as today, this week and earlier */
const NotificationPanel = ({
  notifications,
  onClose,
  onFilterClick,
  onMoreClick,
  onNotificationClick,
  onAction,
  onToggleRead,
  onArchive
}: NotificationPanelProps): React.JSX.Element => {
  useExtendI18n(locales)
  const { t, lang } = useI18n()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000)
    return (): void => clearInterval(interval)
  }, [])

  const unreadCount = notifications.filter(item => item.unread).length
  const groups = GROUP_KEYS.map(key => ({
    key,
    items: notifications.filter(
      item => computeGroupKey(new Date(item.updatedAt), now) === key
    )
  })).filter(group => group.items.length > 0)

  return (
    <Box data-testid="notification-panel">
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', px: 2, py: 1.5 }}
      >
        <Typography variant="h5" component="h2">
          {t('NotificationPanel.title')}
        </Typography>
        {unreadCount > 0 && (
          <Chip size="small" label={unreadCount} data-testid="unread-count" />
        )}
        <Box sx={{ flexGrow: 1 }} />
        {onFilterClick !== undefined && (
          <IconButton
            size="small"
            aria-label={t('NotificationPanel.filter')}
            onClick={onFilterClick}
          >
            <Icon icon={Filter} aria-hidden />
          </IconButton>
        )}
        {onMoreClick !== undefined && (
          <IconButton
            size="small"
            aria-label={t('NotificationPanel.more')}
            onClick={onMoreClick}
          >
            <Icon icon={Dots} aria-hidden />
          </IconButton>
        )}
        <IconButton
          size="small"
          aria-label={t('NotificationPanel.close')}
          onClick={onClose}
        >
          <Icon icon={CrossMedium} aria-hidden />
        </IconButton>
      </Stack>
      {groups.map(({ key, items }) => (
        <List
          key={key}
          subheader={
            <ListSubheader>{t(`NotificationPanel.${key}`)}</ListSubheader>
          }
        >
          {items.map(notification => (
            <NotificationItem
              key={notification.id}
              title={notification.title}
              preview={notification.preview}
              time={formatTime({
                date: new Date(notification.updatedAt),
                now,
                lang,
                t
              })}
              unread={notification.unread}
              initials={notification.initials}
              avatarUrl={notification.avatarUrl}
              appIcon={notification.appIcon}
              actions={notification.actions}
              action={notification.action}
              onClick={() => onNotificationClick(notification.id)}
              onAction={actionId => onAction?.(notification.id, actionId)}
              onToggleRead={
                onToggleRead !== undefined
                  ? (): void => onToggleRead(notification.id)
                  : undefined
              }
              onArchive={
                onArchive !== undefined
                  ? (): void => onArchive(notification.id)
                  : undefined
              }
            />
          ))}
        </List>
      ))}
    </Box>
  )
}

export default NotificationPanel
