import { Button } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'
import { useForkRef } from '@mui/material/utils'
import cx from 'classnames'
import React, {
  HTMLAttributes,
  ReactNode,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState
} from 'react'

import { Dash, Icon, ResizeCorner } from '@linagora/twake-icons'
import { useExtendI18n, useI18n } from 'twake-i18n'

import ConfirmDialog from '../Dialogs/ConfirmDialog.js'
import WidgetHeader from './WidgetHeader.js'
import { locales } from './locales/index.js'
import { getWidth } from './resize.js'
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
   * Shown at the end of the header, an `IconButton` that opens the app for
   * instance. The widget only sizes the icon buttons
   */
  action?: ReactNode
  /** Move mode: the widget shakes and its corner resizes it */
  moving?: boolean
  /** Called when move mode is left (Escape, click outside) */
  onMovingChange?: (moving: boolean) => void
  /** Filters of the widget, shown in its header */
  filters?: WidgetFilter[]
  /** Called once the removal is confirmed. Shows a remove button in move mode */
  onRemove?: () => void
  /**
   * Content of the widget, laid out in a column. Its height is the smallest one
   * of the widget. `flex: 1` makes an element fill a taller widget, and
   * `flex: '1 1 200px', overflow: 'auto'` makes a list scroll from 200px
   */
  children?: ReactNode
  sx?: SxProps<Theme>
}

/** Container of a home widget: header, move mode and resize. The app owns the content */
const Widget = forwardRef<HTMLElement, WidgetProps>(
  (
    {
      title,
      icon,
      badge,
      action,
      moving = false,
      onMovingChange,
      size: sizeProp,
      defaultSize,
      minSpan,
      maxHeight,
      grid: gridProp,
      onSizeChange,
      onResizeEnd,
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
    const [confirmOpen, setConfirmOpen] = useState(false)
    const innerRef = useRef<HTMLDivElement>(null)
    const rootRef = useRef<HTMLElement>(null)
    const handleRef = useForkRef(ref, rootRef)
    const { size, grid, isResizing, handleProps } = useWidgetResize(
      rootRef,
      innerRef,
      {
        size: sizeProp,
        defaultSize,
        minSpan,
        maxHeight,
        grid: gridProp,
        onSizeChange,
        onResizeEnd
      }
    )
    const sizeStyle = size && {
      width: getWidth(size.span, grid),
      // Not `height`: a widget is never shorter than its content
      minHeight: size.height
    }

    const leave = useCallback(() => {
      onMovingChange?.(false)
    }, [onMovingChange])
    useLeaveMoving(moving && !isResizing, leave)

    // React 18 and 19 do not take the same value for an `inert` prop
    useEffect(() => {
      innerRef.current?.toggleAttribute('inert', moving)
    }, [moving])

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
              {action && (
                <Actions className="TwakeWidget-actions">{action}</Actions>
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

export type {
  WidgetFilter,
  WidgetGrid,
  WidgetSize,
  WidgetSpan
} from './types.js'

export default Widget
