import { createContext } from 'react'

import type { WidgetGrid } from '../Widget/types.js'

interface WidgetBoardCell {
  grid?: Partial<WidgetGrid>
  /** Columns that fit in the board, a widget cannot be larger */
  columns: number
  moving: boolean
  setMoving: (moving: boolean) => void
  setResizing: (resizing: boolean) => void
  isDragging: boolean
}

/** What a widget needs to know of the board it is in */
export const WidgetBoardContext = createContext<WidgetBoardCell | null>(null)
