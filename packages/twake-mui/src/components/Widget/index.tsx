import { Button, IconButton } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'
import { useForkRef } from '@mui/material/utils'
import cx from 'classnames'
import React, {
  Children,
  Fragment,
  HTMLAttributes,
  ReactNode,
  cloneElement,
  forwardRef,
  useCallback,
  useContext,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState
} from 'react'

import { Dash, Dots, Icon, ResizeCorner } from '@linagora/twake-icons'
import { useExtendI18n, useI18n } from 'twake-i18n'

import ConfirmDialog from '../Dialogs/ConfirmDialog.js'
import Menu from '../Menu/index.js'
import { WidgetBoardContext } from '../WidgetBoard/context.js'
import WidgetHeader from './WidgetHeader.js'
import { WidgetMenuContext } from './WidgetOption.js'
import { locales } from './locales/index.js'
import { MAX_SPAN, getWidth } from './resize.js'
import {
  Actions,
  Content,
  Inner,
  LandingSlot,
  RemoveBadge,
  ResizeHandle,
  Root
} from './styles.js'
import type { WidgetFilter } from './types.js'
import { ROOT_CLASS, useLeaveMoving } from './useLeaveMoving.js'
import { WidgetResizeOptions, useWidgetResize } from './useWidgetResize.js'

export interface WidgetProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, WidgetResizeOptions {
  title: ReactNode
  /** Logo displayed before the title */
  icon?: ReactNode
  /** Small counter displayed after the title */
  badge?: ReactNode
  /**
   * Shown before the "more" button, an `IconButton` that opens the app for
   * instance. The widget only sizes the icon buttons
   */
  action?: ReactNode
  /**
   * Move mode: the widget is resized and, on a `WidgetBoard`, dragged. Leave
   * undefined to let the widget, or its board, handle it by itself
   */
  moving?: boolean
  /** Called when move mode is entered (menu) or left (Escape, click outside) */
  onMovingChange?: (moving: boolean) => void
  /**
   * Options of the "more" menu, that is hidden without them: the ones of the
   * library (`WidgetMoveOption`, `WidgetManageOption`, `WidgetRemoveOption`),
   * custom ones (`WidgetOption`) and dividers
   */
  options?: ReactNode
  /** Filters of the widget, shown in its header */
  filters?: WidgetFilter[]
  /**
   * Called once the removal is confirmed. Shows a remove button in move mode, and
   * is needed by `WidgetRemoveOption`
   */
  onRemove?: () => void
  /**
   * Content of the widget, laid out in a column. Its height is the smallest one
   * of the widget. `flex: 1` makes an element fill a taller widget, and
   * `flex: '1 1 200px', overflow: 'auto'` makes a list scroll from 200px
   */
  children?: ReactNode
  sx?: SxProps<Theme>
}

/** Options of a menu, that takes no fragment */
const flatten = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap(child =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children).map((option, index) =>
          isValidElement(option)
            ? cloneElement(option, { key: `${child.key}${index}` })
            : option
        )
      : [child]
  )

/** Container of a home widget: header, menu, move mode and resize. The app owns the content, and a `WidgetBoard` places the widgets */
const Widget = forwardRef<HTMLElement, WidgetProps>(
  (
    {
      title,
      icon,
      badge,
      action,
      moving: movingProp,
      onMovingChange,
      size: sizeProp,
      defaultSize,
      minSpan,
      maxHeight,
      grid: gridProp,
      onSizeChange,
      onResizeEnd,
      options,
      filters = [],
      onRemove,
      className,
      style,
      children,
      ...props
    },
    ref
  ) => {
    useExtendI18n(locales)
    const { t } = useI18n()
    const id = useId()
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [movingState, setMovingState] = useState(false)
    const innerRef = useRef<HTMLDivElement>(null)
    const rootRef = useRef<HTMLElement>(null)
    const handleRef = useForkRef(ref, rootRef)
    const board = useContext(WidgetBoardContext)
    const columns = board?.columns ?? MAX_SPAN
    const { size, grid, isResizing, handleProps } = useWidgetResize(
      rootRef,
      innerRef,
      {
        size: sizeProp,
        // On a board, the widget has to have a width
        defaultSize:
          defaultSize ??
          (board ? { span: minSpan ?? 1, height: 0 } : undefined),
        minSpan,
        maxHeight,
        grid: gridProp ?? board?.grid,
        onSizeChange,
        onResizeEnd
      },
      columns
    )
    const sizeStyle = size && {
      width: getWidth(Math.min(size.span, columns), grid),
      // Not `height`: a widget is never shorter than its content
      minHeight: size.height
    }
    const moving = movingProp ?? board?.moving ?? movingState

    const setMoving = (value: boolean): void => {
      setMovingState(value)
      board?.setMoving(value)
      onMovingChange?.(value)
    }

    const leave = useCallback(() => {
      setMovingState(false)
      onMovingChange?.(false)
    }, [onMovingChange])
    // A board leaves move mode for all its widgets
    useLeaveMoving(moving && !isResizing && !board, leave)

    const setBoardResizing = board?.setResizing
    useEffect(() => {
      setBoardResizing?.(isResizing)
    }, [isResizing, setBoardResizing])

    // React 18 and 19 do not take the same value for an `inert` prop
    useEffect(() => {
      innerRef.current?.toggleAttribute('inert', moving)
    }, [moving])

    const closeMenu = (): void => setMenuAnchor(null)

    const menuItems = flatten(options)
    const menu = {
      close: closeMenu,
      startMoving: (): void => setMoving(true),
      remove: onRemove && ((): void => setConfirmOpen(true))
    }

    const handleConfirmRemove = (): void => {
      setConfirmOpen(false)
      onRemove?.()
    }

    return (
      <>
        <Root
          ref={handleRef}
          aria-labelledby={`${id}-title`}
          {...props}
          moving={moving}
          resizing={isResizing}
          dragging={board?.isDragging}
          onBoard={!!board}
          className={cx(ROOT_CLASS, className)}
          style={{ ...style, ...sizeStyle }}
        >
          <Inner moving={moving} ref={innerRef}>
            <WidgetHeader
              icon={icon}
              title={title}
              titleId={`${id}-title`}
              badge={badge}
              filters={filters}
            >
              {(action || menuItems.length > 0) && (
                <Actions className="TwakeWidget-actions">
                  {action}
                  {menuItems.length > 0 && (
                    <IconButton
                      id={`${id}-more`}
                      aria-label={t('Widget.more')}
                      aria-haspopup="menu"
                      aria-expanded={!!menuAnchor}
                      aria-controls={menuAnchor ? `${id}-menu` : undefined}
                      onClick={event => setMenuAnchor(event.currentTarget)}
                      sx={
                        menuAnchor
                          ? { backgroundColor: 'action.focus' }
                          : undefined
                      }
                    >
                      <Icon icon={Dots} size={16} />
                    </IconButton>
                  )}
                </Actions>
              )}
            </WidgetHeader>
            <Content>{children}</Content>
          </Inner>
          {moving && onRemove && (
            <RemoveBadge
              type="button"
              aria-label={t('Widget.remove')}
              onClick={() => setConfirmOpen(true)}
            >
              <Icon icon={Dash} size={12} />
            </RemoveBadge>
          )}
          {isResizing && <LandingSlot style={sizeStyle} />}
          {moving && (
            <ResizeHandle aria-hidden {...handleProps}>
              <Icon icon={ResizeCorner} size={42} />
            </ResizeHandle>
          )}
        </Root>

        <WidgetMenuContext.Provider value={menu}>
          <Menu
            id={`${id}-menu`}
            anchorEl={menuAnchor}
            open={!!menuAnchor}
            onClose={closeMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: { sx: { minWidth: 225, marginTop: '4px' } },
              list: { 'aria-labelledby': `${id}-more` }
            }}
          >
            {menuItems}
          </Menu>
        </WidgetMenuContext.Provider>

        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          title={t('Widget.confirm.title')}
          content={t('Widget.confirm.content')}
          actions={
            <>
              <Button variant="outlined" onClick={() => setConfirmOpen(false)}>
                {t('Widget.confirm.cancel')}
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={handleConfirmRemove}
              >
                {t('Widget.confirm.remove')}
              </Button>
            </>
          }
        />
      </>
    )
  }
)

Widget.displayName = 'Widget'

export {
  WidgetManageOption,
  WidgetMoveOption,
  WidgetOption,
  WidgetRemoveOption
} from './WidgetOption.js'
export type { WidgetOptionProps } from './WidgetOption.js'
export type {
  WidgetFilter,
  WidgetGrid,
  WidgetSize,
  WidgetSpan
} from './types.js'

export default Widget
