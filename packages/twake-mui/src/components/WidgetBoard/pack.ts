import type { WidgetGrid } from '../Widget/types.js'

export interface Box {
  width: number
  height: number
}

export interface Place extends Box {
  x: number
  y: number
}

interface Block {
  column: number
  span: number
  top: number
  /** Includes the gap */
  bottom: number
}

/** Number of columns that a width takes, or can hold */
export const countColumns = (
  width: number,
  { columnWidth, gap }: WidgetGrid
): number => (width + gap) / (columnWidth + gap)

/**
 * Places the widgets in their order: each one takes the highest free spot, then
 * the one most to the left, including the holes beside taller widgets
 */
export const pack = (
  boxes: Box[],
  columns: number,
  grid: WidgetGrid
): { places: Place[]; height: number } => {
  const { columnWidth, gap } = grid
  const blocks: Block[] = []

  const isFree = (
    column: number,
    span: number,
    top: number,
    height: number
  ): boolean =>
    blocks.every(
      block =>
        column + span <= block.column ||
        block.column + block.span <= column ||
        top + height + gap <= block.top ||
        block.bottom <= top
    )

  const places = boxes.map(({ width, height }) => {
    const span = Math.max(
      1,
      Math.min(columns, Math.round(countColumns(width, grid)))
    )
    const tops = [0, ...blocks.map(block => block.bottom)].sort((a, b) => a - b)
    // There is always room under the last block
    let column = 0
    const top =
      tops.find(candidate => {
        for (column = 0; column + span <= columns; column++) {
          if (isFree(column, span, candidate, height)) return true
        }
        return false
      }) ?? 0

    blocks.push({ column, span, top, bottom: top + height + gap })
    return { x: column * (columnWidth + gap), y: top, width, height }
  })

  return {
    places,
    height: Math.max(0, ...places.map(({ y, height }) => y + height))
  }
}

/** The order once a widget has taken the place of another one, or the last place */
export const moveTo = (
  order: string[],
  id: string,
  target?: string
): string[] => {
  const others = order.filter(other => other !== id)
  const index = target === undefined ? others.length : order.indexOf(target)

  return [...others.slice(0, index), id, ...others.slice(index)]
}
