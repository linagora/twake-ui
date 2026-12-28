import { ListItemIcon, ListItemText, MenuItem } from '@mui/material'
import type { MenuItemProps } from '@mui/material'
import { styled } from '@mui/material/styles'
import React, {
  MouseEvent,
  ReactNode,
  createContext,
  forwardRef,
  useContext
} from 'react'

import { Icon, Mosaic, Move, Trash } from '@linagora/twake-icons'
import { useI18n } from 'twake-i18n'

interface WidgetMenu {
  close: () => void
  startMoving: () => void
  /** Asks to confirm. Not set if the widget has no `onRemove` */
  remove?: () => void
}

/** What the options can do on the widget they are in */
export const WidgetMenuContext = createContext<WidgetMenu | null>(null)

export interface WidgetOptionProps extends MenuItemProps {
  /** Icon of 16px before the label */
  icon?: ReactNode
  /** Red, for an option that loses something */
  destructive?: boolean
}

const OptionItem = styled(MenuItem, {
  shouldForwardProp: prop => prop !== 'destructive' && prop !== 'sx'
})<{ destructive?: boolean }>(({ theme, destructive }) => ({
  ...(destructive && {
    color: theme.vars.palette.error.main,
    // The theme colours the icons of menu items
    '&& .MuiListItemIcon-root': { color: 'inherit' }
  })
}))

/**
 * Option of the menu of a widget, that closes the menu on click. A component
 * that wraps it must give it the props it receives, for the keyboard navigation
 */
export const WidgetOption = forwardRef<HTMLLIElement, WidgetOptionProps>(
  ({ icon, destructive, onClick, children, ...props }, ref) => {
    const menu = useContext(WidgetMenuContext)

    const handleClick = (event: MouseEvent<HTMLLIElement>): void => {
      menu?.close()
      onClick?.(event)
    }

    return (
      <OptionItem
        ref={ref}
        {...props}
        destructive={destructive}
        onClick={handleClick}
      >
        {icon && (
          <ListItemIcon sx={{ '& > svg': { margin: '2px' } }}>
            {icon}
          </ListItemIcon>
        )}
        <ListItemText>{children}</ListItemText>
      </OptionItem>
    )
  }
)
WidgetOption.displayName = 'WidgetOption'

/** Puts the widget in move mode, to resize it and to drag it on its `WidgetBoard` */
export const WidgetMoveOption = forwardRef<
  HTMLLIElement,
  Omit<WidgetOptionProps, 'onClick'>
>(({ children, ...props }, ref) => {
  const { t } = useI18n()
  const menu = useContext(WidgetMenuContext)

  return (
    <WidgetOption
      ref={ref}
      icon={<Icon icon={Move} size={16} />}
      {...props}
      onClick={() => menu?.startMoving()}
    >
      {children ?? t('Widget.move')}
    </WidgetOption>
  )
})
WidgetMoveOption.displayName = 'WidgetMoveOption'

/** The app opens its dialog on click, a `WidgetManageDialog` for instance */
export const WidgetManageOption = forwardRef<
  HTMLLIElement,
  WidgetOptionProps & Required<Pick<WidgetOptionProps, 'onClick'>>
>(({ children, ...props }, ref) => {
  const { t } = useI18n()

  return (
    <WidgetOption ref={ref} icon={<Icon icon={Mosaic} size={16} />} {...props}>
      {children ?? t('Widget.manage')}
    </WidgetOption>
  )
})
WidgetManageOption.displayName = 'WidgetManageOption'

/** Asks to confirm, then calls the `onRemove` of the widget. Hidden without it */
export const WidgetRemoveOption = forwardRef<
  HTMLLIElement,
  Omit<WidgetOptionProps, 'onClick'>
>(({ children, ...props }, ref) => {
  const { t } = useI18n()
  const menu = useContext(WidgetMenuContext)
  if (!menu?.remove) return null

  return (
    <WidgetOption
      ref={ref}
      icon={<Icon icon={Trash} size={16} />}
      destructive
      {...props}
      onClick={menu.remove}
    >
      {children ?? t('Widget.remove')}
    </WidgetOption>
  )
})
WidgetRemoveOption.displayName = 'WidgetRemoveOption'
