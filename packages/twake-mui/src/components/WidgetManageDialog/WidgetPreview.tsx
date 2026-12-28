import { Box } from '@mui/material'
import React, {
  ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState
} from 'react'

import { defaultGrid, getWidth } from '../Widget/resize.js'
import { WidgetBoardContext } from '../WidgetBoard/context.js'

const PREVIEW_WIDTH = 240
const PREVIEW_MAX_HEIGHT = 260
/** Width of a widget that has no `size` */
const DEFAULT_WIDTH = getWidth(2, defaultGrid)

/** Scaled copy of a widget, that nothing can reach */
const WidgetPreview = ({
  children
}: {
  children: ReactNode
}): React.ReactElement => {
  const contentRef = useRef<HTMLDivElement>(null)
  const [{ width, height }, setSize] = useState({
    width: DEFAULT_WIDTH,
    height: 0
  })
  const scale = Math.min(
    1,
    PREVIEW_WIDTH / width,
    PREVIEW_MAX_HEIGHT / (height || PREVIEW_MAX_HEIGHT)
  )
  // React 18 and 19 do not take the same value for an `inert` prop
  const setInert = useCallback((node: HTMLElement | null) => {
    node?.setAttribute('inert', '')
  }, [])

  // On each render, as the app may replace the widget
  useLayoutEffect(() => {
    const widget = contentRef.current?.firstElementChild
    if (!(widget instanceof HTMLElement)) return

    // Not affected by the scale
    const measure = (): void => {
      const { offsetWidth, offsetHeight } = widget
      setSize(prev =>
        !offsetWidth ||
        (prev.width === offsetWidth && prev.height === offsetHeight)
          ? prev
          : { width: offsetWidth, height: offsetHeight }
      )
    }
    measure()

    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(widget)
    return (): void => observer.disconnect()
  })

  return (
    <Box
      ref={setInert}
      aria-hidden
      sx={{
        width: width * scale,
        height: height * scale,
        margin: 'auto',
        overflow: 'hidden',
        '& .TwakeWidget-actions': { display: 'none' }
      }}
    >
      <Box
        ref={contentRef}
        sx={{
          width: DEFAULT_WIDTH,
          scale: String(scale),
          transformOrigin: '0 0'
        }}
      >
        {/* The dialog may be rendered by a widget of a board */}
        <WidgetBoardContext.Provider value={null}>
          {children}
        </WidgetBoardContext.Provider>
      </Box>
    </Box>
  )
}

export default WidgetPreview
