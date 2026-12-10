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

/** Offsets that keep the whole paper inside the window */
const getBounds = (
  paper: HTMLElement,
  [x, y]: Offset
): { left: number; right: number; top: number; bottom: number } => {
  const rect = paper.getBoundingClientRect()
  const left = x - rect.left
  const top = y - rect.top
  return {
    left,
    // A paper larger than the window keeps its left and top edges in view
    right: Math.max(left, x + window.innerWidth - rect.right),
    top,
    bottom: Math.max(top, y + window.innerHeight - rect.bottom)
  }
}

const isOnHandle = (
  paper: HTMLElement | null,
  target: EventTarget
): boolean => {
  if (!paper || !(target instanceof Element)) return false
  if (target.closest(interactiveSelector)) return false
  const handle = target.closest(handleSelector)
  // React events bubble through portals: the title of a dialog opened from
  // this one reaches this paper, but is not inside it
  return handle !== null && paper.contains(handle)
}

/**
 * Paper of `Dialog`: when the dialog is draggable, a press on its title or on
 * a `DialogDragHandle` moves it.
 */
const DraggablePaper = React.forwardRef<HTMLDivElement, PaperProps>(
  function DraggablePaper({ onPointerDown, onDragStart, sx, ...props }, ref) {
    const isDraggable = useContext(DialogDragContext)
    const paperRef = useRef<HTMLDivElement>(null)
    const handleRef = useForkRef(paperRef, ref)
    const offset = useRef<Offset>([0, 0])

    const bind = useDrag(
      ({ offset: [x, y] }) => {
        offset.current = [x, y]
        if (paperRef.current) {
          paperRef.current.style.transform = `translate(${x}px, ${y}px)`
        }
      },
      {
        enabled: isDraggable,
        from: () => offset.current,
        bounds: () =>
          paperRef.current
            ? getBounds(paperRef.current, offset.current)
            : { left: 0, right: 0, top: 0, bottom: 0 },
        // The arrow keys belong to the fields of the dialog
        keys: false
      }
    )

    // Back to its place when it stops being draggable (expanded, full screen)
    useEffect(() => {
      if (isDraggable) return
      offset.current = [0, 0]
      if (paperRef.current) paperRef.current.style.transform = ''
    }, [isDraggable])

    const { onPointerDown: startDrag, ...dragHandlers } = bind()

    const handlePointerDown = (
      event: React.PointerEvent<HTMLDivElement>
    ): void => {
      onPointerDown?.(event)
      if (isDraggable && isOnHandle(paperRef.current, event.target)) {
        startDrag?.(event)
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
        {...dragHandlers}
        ref={handleRef}
        onPointerDown={handlePointerDown}
        onDragStart={handleDragStart}
        sx={[isDraggable && handleSx, ...toSxArray(sx)]}
      />
    )
  }
)

export default DraggablePaper
