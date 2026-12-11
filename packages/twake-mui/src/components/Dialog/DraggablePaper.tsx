import { Paper, PaperProps, SxProps, Theme } from '@mui/material'
import { useForkRef } from '@mui/material/utils'
import { useDrag } from '@use-gesture/react'
import React, { createContext, useContext, useEffect, useRef } from 'react'

/** Class of the elements a draggable dialog is moved by, besides its title */
export const dialogDragHandleClassName = 'DialogDragHandle-root'

const handleSelector = `.MuiDialogTitle-root, .${dialogDragHandleClassName}`

// A press on these keeps its own meaning (close button of a title, a field)
const interactiveSelector =
  'a, button, input, select, textarea, [contenteditable], [role="button"]'

/** Whether the dialog around the paper can be moved */
export const DialogDragContext = createContext(false)

type Offset = [number, number]

const origin: Offset = [0, 0]

const handleSx = {
  [`& :is(${handleSelector})`]: {
    cursor: 'move',
    userSelect: 'none',
    touchAction: 'none'
  }
} satisfies SxProps<Theme>

const toSxArray = (
  sx: PaperProps['sx']
): readonly Exclude<SxProps<Theme>, readonly unknown[]>[] =>
  Array.isArray(sx)
    ? (sx as readonly Exclude<SxProps<Theme>, readonly unknown[]>[])
    : sx
      ? [sx as Exclude<SxProps<Theme>, readonly unknown[]>]
      : []

const chain =
  <E,>(
    first: ((event: E) => void) | undefined,
    second: ((event: E) => void) | undefined
  ) =>
  (event: E): void => {
    first?.(event)
    second?.(event)
  }

/** Offsets that keep the whole paper inside the window */
const getBounds = (
  paper: HTMLElement,
  [x, y]: Offset
): { left: number; right: number; top: number; bottom: number } => {
  const rect = paper.getBoundingClientRect()
  // Not the window of the app when the dialog shows in another frame, as in
  // the overlay of TwakeSpace
  const { innerWidth, innerHeight } = paper.ownerDocument.defaultView ?? window
  const left = x - rect.left
  const top = y - rect.top
  return {
    left,
    // A paper larger than the window keeps its left and top edges in view
    right: Math.max(left, x + innerWidth - rect.right),
    top,
    bottom: Math.max(top, y + innerHeight - rect.bottom)
  }
}

const isOnHandle = (
  paper: HTMLElement | null,
  target: EventTarget
): boolean => {
  // No `instanceof`: in another frame, elements are of another `Element` class
  const element = target as Partial<Element>
  if (!paper || !element.closest) return false
  if (element.closest(interactiveSelector)) return false
  const handle = element.closest(handleSelector)
  // React events bubble through portals: the title of a dialog opened from
  // this one reaches this paper, but is not inside it
  return handle !== null && paper.contains(handle)
}

/**
 * Paper of `Dialog`: when the dialog is draggable, a press on its title or on
 * a `DialogDragHandle` moves it.
 */
const DraggablePaper = React.forwardRef<HTMLDivElement, PaperProps>(
  function DraggablePaper(
    {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onDragStart,
      style,
      sx,
      ...props
    },
    ref
  ) {
    const isDraggable = useContext(DialogDragContext)
    const paperRef = useRef<HTMLDivElement>(null)
    const handleRef = useForkRef(paperRef, ref)
    const offset = useRef<Offset | null>(null)

    const bind = useDrag(
      ({ offset: [x, y] }) => {
        offset.current = [x, y]
        if (paperRef.current) {
          paperRef.current.style.transform =
            `translate(${x}px, ${y}px) ${style?.transform ?? ''}`.trim()
        }
      },
      {
        enabled: isDraggable,
        from: () => offset.current ?? origin,
        bounds: () =>
          paperRef.current
            ? getBounds(paperRef.current, offset.current ?? origin)
            : { left: 0, right: 0, top: 0, bottom: 0 },
        // The arrow keys belong to the fields of the dialog
        pointer: { keys: false }
      }
    )

    // Back to its place when it stops being draggable (expanded, full screen)
    useEffect(() => {
      if (isDraggable || !offset.current) return
      offset.current = null
      if (paperRef.current) {
        paperRef.current.style.transform = style?.transform ?? ''
      }
    }, [isDraggable, style?.transform])

    const drag: React.DOMAttributes<HTMLDivElement> = bind()

    const handlePointerDown = (
      event: React.PointerEvent<HTMLDivElement>
    ): void => {
      onPointerDown?.(event)
      if (isDraggable && isOnHandle(paperRef.current, event.target)) {
        drag.onPointerDown?.(event)
      }
    }

    // The browser would drag the image of a title instead of the dialog
    const handleDragStart = (event: React.DragEvent<HTMLDivElement>): void => {
      onDragStart?.(event)
      if (isDraggable && isOnHandle(paperRef.current, event.target)) {
        event.preventDefault()
      }
    }

    return (
      <Paper
        {...props}
        ref={handleRef}
        style={style}
        onPointerDown={handlePointerDown}
        onPointerMove={chain(onPointerMove, drag.onPointerMove)}
        onPointerUp={chain(onPointerUp, drag.onPointerUp)}
        onPointerCancel={chain(onPointerCancel, drag.onPointerCancel)}
        onLostPointerCapture={chain(
          onLostPointerCapture,
          drag.onLostPointerCapture
        )}
        onDragStart={handleDragStart}
        sx={[isDraggable && handleSx, ...toSxArray(sx)]}
      />
    )
  }
)

export default DraggablePaper
