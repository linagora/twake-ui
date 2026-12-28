/** The 4 sizes of a widget, in columns of the grid */
export type WidgetSpan = 1 | 2 | 3 | 4

export interface WidgetSize {
  span: WidgetSpan
  /** Height in px. The widget is taller if its content needs it */
  height: number
}

/** Steps of the resize, in px */
export interface WidgetGrid {
  columnWidth: number
  gap: number
  rowHeight: number
}

/** What a widget is narrowed to: a person, a project, a keyword... */
export interface WidgetFilter {
  id: string
  label: string
}
