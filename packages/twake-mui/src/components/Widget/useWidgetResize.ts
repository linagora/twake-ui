import type { PointerEvent, PointerEventHandler, RefObject } from 'react'
import { useRef, useState } from 'react'

import {
  DEFAULT_MAX_HEIGHT,
  defaultGrid,
  getResizedSize,
  getWidth
} from './resize.js'
import type { WidgetGrid, WidgetSize, WidgetSpan } from './types.js'

export interface WidgetResizeOptions {
  /** Size of the widget. Leave undefined to let the widget handle it by itself */
  size?: WidgetSize
  /** First size of a widget that handles it by itself. Without it, CSS sizes the widget until it is resized */
  defaultSize?: WidgetSize
  /** Smallest of the 4 sizes the content fits in. The smallest height is the one of the content */
  minSpan?: WidgetSpan
  maxHeight?: number
  /** Columns and rows the resize snaps to, those of the home by default */
  grid?: Partial<WidgetGrid>
  /** Called at each step while the corner is dragged */
  onSizeChange?: (size: WidgetSize) => void
  /** Called with the last size once the corner is released */
  onResizeEnd?: (size: WidgetSize) => void
}

interface Drag {
  x: number
  y: number
  width: number
  height: number
  size: WidgetSize
  /** Heights of the content already measured, by span */
  minHeights: Partial<Record<WidgetSpan, number>>
}

interface WidgetResize {
  size?: WidgetSize
  grid: WidgetGrid
  isResizing: boolean
  handleProps: Record<
    'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel',
    PointerEventHandler<HTMLElement>
  >
}

/**
 * Height the content needs in a widget of this width. The root is not touched,
 * as its transition would be cut
 */
const measureHeight = (inner: HTMLElement, width: number): number => {
  const { cssText } = inner.style
  Object.assign(inner.style, {
    flex: 'none',
    alignSelf: 'flex-start',
    width: `${width}px`
  })
  const height = inner.offsetHeight
  inner.style.cssText = cssText

  return height
}

/** Resizes a widget from its corner, step by step on the grid */
export const useWidgetResize = (
  rootRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  {
    size: sizeProp,
    defaultSize,
    minSpan = 1,
    maxHeight = DEFAULT_MAX_HEIGHT,
    grid: gridProp,
    onSizeChange,
    onResizeEnd
  }: WidgetResizeOptions,
  maxSpan?: number
): WidgetResize => {
  const [sizeState, setSizeState] = useState(defaultSize)
  const [isResizing, setIsResizing] = useState(false)
  const dragRef = useRef<Drag | null>(null)
  const grid = { ...defaultGrid, ...gridProp }

  const getSize = (
    { width, height, minHeights }: Omit<Drag, 'x' | 'y' | 'size'>,
    deltaX = 0,
    deltaY = 0
  ): WidgetSize =>
    getResizedSize({
      width,
      height,
      deltaX,
      deltaY,
      grid,
      minSpan,
      maxSpan,
      maxHeight,
      getMinHeight: span =>
        (minHeights[span] ??= innerRef.current
          ? measureHeight(innerRef.current, getWidth(span, grid))
          : 0)
    })

  const handlePointerDown = (event: PointerEvent<HTMLElement>): void => {
    const root = rootRef.current
    if (!root || event.button !== 0) return

    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    // Not getBoundingClientRect: the widget is tilted
    const start = {
      width: root.offsetWidth,
      height: root.offsetHeight,
      minHeights: {}
    }
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      ...start,
      size: getSize(start)
    }
    setIsResizing(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>): void => {
    const drag = dragRef.current
    if (!drag) return

    const size = getSize(drag, event.clientX - drag.x, event.clientY - drag.y)
    if (size.span === drag.size.span && size.height === drag.size.height) return

    drag.size = size
    setSizeState(size)
    onSizeChange?.(size)
  }

  const handlePointerEnd = (): void => {
    const drag = dragRef.current
    if (!drag) return

    dragRef.current = null
    setIsResizing(false)
    onResizeEnd?.(drag.size)
  }

  return {
    size: sizeProp ?? sizeState,
    grid,
    isResizing,
    handleProps: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd
    }
  }
}
