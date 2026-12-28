import type { WidgetGrid, WidgetSize, WidgetSpan } from './types.js'

export const defaultGrid: WidgetGrid = {
  columnWidth: 247,
  gap: 19,
  rowHeight: 24
}

export const MAX_SPAN: WidgetSpan = 4

export const DEFAULT_MAX_HEIGHT = 1100

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value))

export const getWidth = (
  span: number,
  { columnWidth, gap }: WidgetGrid
): number => span * columnWidth + (span - 1) * gap

/** Size of a widget whose corner was dragged, rows being counted from where it started */
export const getResizedSize = ({
  width,
  height,
  deltaX,
  deltaY,
  grid,
  minSpan,
  maxSpan = MAX_SPAN,
  getMinHeight,
  maxHeight
}: {
  /** Size when the drag started, in px */
  width: number
  height: number
  deltaX: number
  deltaY: number
  grid: WidgetGrid
  minSpan: WidgetSpan
  maxSpan?: number
  /** Height of the content, that depends on the width it wraps in */
  getMinHeight: (span: WidgetSpan) => number
  maxHeight: number
}): WidgetSize => {
  const { columnWidth, gap, rowHeight } = grid
  const span = clamp(
    Math.round((width + deltaX + gap) / (columnWidth + gap)),
    Math.min(minSpan, maxSpan),
    maxSpan
  ) as WidgetSpan
  const minHeight = getMinHeight(span)
  const rows = Math.round(deltaY / rowHeight)

  return {
    span,
    height: clamp(
      height + rows * rowHeight,
      minHeight,
      Math.max(minHeight, maxHeight)
    )
  }
}
