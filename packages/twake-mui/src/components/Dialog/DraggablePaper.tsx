import { Paper, PaperProps, SxProps, Theme } from '@mui/material'
import { useForkRef } from '@mui/material/utils'
import { useDrag } from '@use-gesture/react'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef
} from 'react'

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

export const toSxArray = (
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
  // Not the window of the app when the dialog shows in another frame
  // (`SpaceOverlay`)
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

/** The nearest offset that keeps the whole paper inside the window */
const getOffsetInside = (paper: HTMLElement, offset: Offset): Offset => {
  const [x, y] = offset
  const { left, right, top, bottom } = getBounds(paper, offset)
  return [
    Math.min(Math.max(x, left), right),
    Math.min(Math.max(y, top), bottom)
  ]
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
  (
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
  ) => {
    const isDraggable = useContext(DialogDragContext)
    const paperRef = useRef<HTMLDivElement>(null)
    const handleRef = useForkRef(paperRef, ref)
    // Null until the paper is moved: it then keeps the transform it was given
    const offset = useRef<Offset | null>(null)
    const givenTransform = style?.transform

    const moveTo = useCallback(
      (to: Offset | null): void => {
        offset.current = to
        if (!paperRef.current) return
        // `none` cannot follow a translation
        const given = givenTransform === 'none' ? '' : (givenTransform ?? '')
        paperRef.current.style.transform = to
          ? `translate(${to[0]}px, ${to[1]}px) ${given}`.trim()
          : (givenTransform ?? '')
      },
      [givenTransform]
    )

    // Always bound: a release ends the drag of a dialog that stopped being
    // draggable on its way
    const bind = useDrag(
      ({ offset: to }) => {
        if (isDraggable) moveTo(to)
      },
      {
        from: () => offset.current ?? origin,
        bounds: () =>
          paperRef.current
            ? getBounds(paperRef.current, offset.current ?? origin)
            : { left: 0, right: 0, top: 0, bottom: 0 },
        // The arrow keys belong to the fields of the dialog
        pointer: { keys: false }
      }
    )

    // React renders the given transform over the translation: apply both
    // again. Back to its place when it stops being draggable (expanded, full
    // screen).
    useLayoutEffect(() => {
      if (offset.current) moveTo(isDraggable ? offset.current : null)
    }, [isDraggable, moveTo])

    useEffect(() => {
      const paper = paperRef.current
      if (!isDraggable || !paper) return
      const view = paper.ownerDocument.defaultView ?? window

      const keepInside = (): void => {
        if (!offset.current) return
        const [x, y] = offset.current
        const inside = getOffsetInside(paper, offset.current)
        if (inside[0] !== x || inside[1] !== y) moveTo(inside)
      }

      // Missing in jsdom
      const observer = view.ResizeObserver
        ? new view.ResizeObserver(keepInside)
        : null
      observer?.observe(paper)
      view.addEventListener('resize', keepInside)
      return (): void => {
        observer?.disconnect()
        view.removeEventListener('resize', keepInside)
      }
    }, [isDraggable, moveTo])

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

DraggablePaper.displayName = 'DraggablePaper'

export default DraggablePaper
