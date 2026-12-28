import { Box as MuiBox } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'
import { styled } from '@mui/material/styles'
import React, {
  HTMLAttributes,
  PointerEvent,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react'

import { defaultGrid } from '../Widget/resize.js'
import { LandingSlot } from '../Widget/styles.js'
import type { WidgetGrid } from '../Widget/types.js'
import { useLeaveMoving } from '../Widget/useLeaveMoving.js'
import { WidgetBoardContext } from './context.js'
import { Box, countColumns, moveTo, pack } from './pack.js'

export interface WidgetBoardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** Ids of the widgets, in their order on the board */
  order: string[]
  /** Called with the new order once a dragged widget is dropped */
  onOrderChange: (order: string[]) => void
  /** Renders the `Widget` of an id */
  renderWidget: (id: string) => ReactNode
  /** Move mode of all the widgets. Leave undefined to let the board handle it */
  moving?: boolean
  /** Called when move mode is entered (`WidgetMoveOption`) or left (Escape, press outside) */
  onMovingChange?: (moving: boolean) => void
  /** Columns and rows of the board and of the resize of its widgets */
  grid?: Partial<WidgetGrid>
  sx?: SxProps<Theme>
}

const MAX_COLUMNS = 4
/** Under this distance, in px, a press is not a drag */
const DRAG_THRESHOLD = 5
const GLIDE_MS = 380
/** Distance to the edges of the window where a drag scrolls, and its step */
const SCROLL_EDGE = 70
const SCROLL_STEP = 14

const glide = (...properties: string[]): string =>
  properties
    .map(name => `${name} ${GLIDE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`)
    .join(', ')

const Slot = styled(LandingSlot)({
  zIndex: 0,
  transition: glide('left', 'top')
})

interface Drag {
  id: string
  /** Pointer when the drag started, in the window and in the board */
  clientX: number
  clientY: number
  x: number
  y: number
  started: boolean
  /** Widget under the pointer, that has already made room */
  over?: string
}

const getScrollParent = (element: HTMLElement): Element | null => {
  let parent = element.parentElement
  while (parent) {
    const { overflowY } = getComputedStyle(parent)
    if (
      /auto|scroll/.test(overflowY) &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent
    }
    parent = parent.parentElement
  }
  return document.scrollingElement
}

const isSame = (a: string[], b: string[]): boolean =>
  a.length === b.length && a.every((id, index) => id === b[index])

/** Board that places widgets on 1 to 4 columns, where they are dragged to be reordered. The app owns their order */
const WidgetBoard = ({
  order: orderProp,
  onOrderChange,
  renderWidget,
  moving: movingProp,
  onMovingChange,
  grid: gridProp,
  style,
  sx,
  ...props
}: WidgetBoardProps): React.ReactElement => {
  const boardRef = useRef<HTMLDivElement>(null)
  const cellsRef = useRef(new Map<string, HTMLElement>())
  const dragRef = useRef<Drag | null>(null)
  const [movingState, setMovingState] = useState(false)
  const [resizing, setResizing] = useState(false)
  const [columns, setColumns] = useState(MAX_COLUMNS)
  const [boxes, setBoxes] = useState<Record<string, Box>>({})
  const boxesRef = useRef(boxes)
  const [dragged, setDragged] = useState<{
    id: string
    /** Its place when the drag started */
    x: number
    y: number
    order: string[]
  } | null>(null)
  // Order of the elements, that only follows the one of the widgets once they
  // have glided: an element that is moved loses its pointer and its transition
  const [settledOrder, setSettledOrder] = useState<string[]>([])

  const grid = { ...defaultGrid, ...gridProp }
  const order = dragged?.order ?? orderProp
  const moving = movingProp ?? movingState
  const { places, height } = pack(
    order.map(id => boxes[id] ?? { width: 0, height: 0 }),
    columns,
    grid
  )
  const ids = [
    ...settledOrder.filter(id => order.includes(id)),
    ...order.filter(id => !settledOrder.includes(id))
  ]

  const setMoving = useCallback(
    (value: boolean): void => {
      setMovingState(value)
      onMovingChange?.(value)
    },
    [onMovingChange]
  )
  const leave = useCallback(() => setMoving(false), [setMoving])
  useLeaveMoving(moving && !resizing && !dragged, leave)

  useEffect(() => {
    if (dragged || isSame(settledOrder, order)) return

    const timeout = setTimeout(() => setSettledOrder(order), GLIDE_MS)
    return (): void => clearTimeout(timeout)
  }, [dragged, order, settledOrder])

  const { columnWidth, gap } = grid
  const measure = useCallback((): void => {
    const board = boardRef.current
    if (!board) return

    const fitting = Math.floor(
      countColumns(board.clientWidth, { ...defaultGrid, columnWidth, gap })
    )
    // Not displayed yet
    if (board.clientWidth) {
      setColumns(Math.max(1, Math.min(MAX_COLUMNS, fitting)))
    }
    const next: Record<string, Box> = {}
    cellsRef.current.forEach(({ offsetWidth, offsetHeight }, id) => {
      next[id] = { width: offsetWidth, height: offsetHeight }
    })
    const prev = boxesRef.current
    const ids = Object.keys(next)
    const isUnchanged =
      ids.length === Object.keys(prev).length &&
      ids.every(
        id =>
          prev[id]?.width === next[id].width &&
          prev[id]?.height === next[id].height
      )
    if (isUnchanged) return

    // Not an updater: React may replay it, and the new object it would return
    // each time would render the board endlessly while a widget is resized
    boxesRef.current = next
    setBoxes(next)
  }, [columnWidth, gap])

  // On each render, as it may come with a new size
  useLayoutEffect(measure)

  // The content of a widget may also change size by itself
  const cellIds = [...order].sort().join()
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    if (boardRef.current) observer.observe(boardRef.current)
    cellsRef.current.forEach(cell => observer.observe(cell))
    return (): void => observer.disconnect()
  }, [cellIds, measure])

  const getPoint = (event: PointerEvent): { x: number; y: number } => {
    const { left = 0, top = 0 } =
      boardRef.current?.getBoundingClientRect() ?? {}
    return { x: event.clientX - left, y: event.clientY - top }
  }

  const handlePointerDown =
    (id: string) =>
    (event: PointerEvent<HTMLElement>): void => {
      const { target, currentTarget } = event
      if (
        !moving ||
        event.button !== 0 ||
        dragRef.current ||
        // Taken by the resize corner
        event.defaultPrevented ||
        // React events also come from the dialogs of the widget
        !(target instanceof Element && currentTarget.contains(target)) ||
        target.closest('button')
      ) {
        return
      }

      event.preventDefault()
      currentTarget.setPointerCapture?.(event.pointerId)
      const { clientX, clientY } = event
      dragRef.current = {
        id,
        clientX,
        clientY,
        ...getPoint(event),
        started: false
      }
    }

  const handlePointerMove = (event: PointerEvent<HTMLElement>): void => {
    const drag = dragRef.current
    if (!drag) return

    const { clientX, clientY } = event
    if (!drag.started) {
      const distance = Math.hypot(
        clientX - drag.clientX,
        clientY - drag.clientY
      )
      if (distance < DRAG_THRESHOLD) return

      drag.started = true
      const { x, y } = places[order.indexOf(drag.id)]
      setDragged({ id: drag.id, x, y, order })
    }

    const cell = cellsRef.current.get(drag.id)
    if (!cell) return

    if (clientY < SCROLL_EDGE) {
      getScrollParent(cell)?.scrollBy(0, -SCROLL_STEP)
    } else if (clientY > window.innerHeight - SCROLL_EDGE) {
      getScrollParent(cell)?.scrollBy(0, SCROLL_STEP)
    }

    // Not a state, that would render all the widgets at each move
    const { x, y } = getPoint(event)
    cell.style.translate = `${x - drag.x}px ${y - drag.y}px`

    const over = order.find((id, index) => {
      const place = places[index]
      return (
        id !== drag.id &&
        x >= place.x &&
        x <= place.x + place.width &&
        y >= place.y &&
        y <= place.y + place.height
      )
    })
    const isMoved = over ? over !== drag.over : y > height
    if (isMoved) {
      setDragged(
        prev => prev && { ...prev, order: moveTo(prev.order, drag.id, over) }
      )
    }
    drag.over = over
  }

  const handlePointerEnd = (): void => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.started) return

    // Glides to its place, from where it was dropped
    const cell = cellsRef.current.get(drag.id)
    if (cell) cell.style.translate = ''
    setDragged(null)
    if (!isSame(order, orderProp)) onOrderChange(order)
  }

  const slot = dragged && places[order.indexOf(dragged.id)]

  return (
    <MuiBox
      ref={boardRef}
      {...props}
      style={{ ...style, height }}
      sx={[
        { position: 'relative', isolation: 'isolate' },
        ...((Array.isArray(sx) ? sx : [sx]) as [])
      ]}
    >
      {slot && (
        <Slot
          style={{
            left: slot.x,
            top: slot.y,
            width: slot.width,
            height: slot.height
          }}
        />
      )}
      {ids.map(id => {
        const isDragging = dragged?.id === id
        const { x, y } = isDragging ? dragged : places[order.indexOf(id)]

        return (
          <div
            key={id}
            ref={(cell): void => {
              if (cell) cellsRef.current.set(id, cell)
              else cellsRef.current.delete(id)
            }}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 'max-content',
              // A new widget is placed at once, then glides like the others
              transition:
                isDragging || !settledOrder.includes(id)
                  ? 'none'
                  : glide('left', 'top', 'translate'),
              zIndex: isDragging ? 2 : undefined,
              touchAction: moving ? 'none' : undefined
            }}
            onPointerDown={handlePointerDown(id)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          >
            <WidgetBoardContext.Provider
              value={{
                grid: gridProp,
                columns,
                moving,
                setMoving,
                setResizing,
                isDragging
              }}
            >
              {renderWidget(id)}
            </WidgetBoardContext.Provider>
          </div>
        )
      })}
    </MuiBox>
  )
}

export default WidgetBoard
