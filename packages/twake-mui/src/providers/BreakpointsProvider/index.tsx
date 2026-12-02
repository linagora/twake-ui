import { useTheme } from '@mui/material'
import React, { ReactNode, useMemo } from 'react'

import {
  Breakpoints,
  BreakpointsContext,
  useThemeBreakpoints
} from '../../hooks/useBreakpoints.js'
import { useAnswerFramesWithWidth, useParentWidth } from './parentWidth.js'

export interface BreakpointsProviderProps {
  /**
   * In a frame, the breakpoints of the parent window's width instead of the
   * frame's, as soon as the `BreakpointsProvider` of the parent sends it
   */
  parentBasedIframe?: boolean
  children?: ReactNode
}

/**
 * Reads the breakpoints once for its children: a `useBreakpoints` below it
 * subscribes to nothing, and renders again only when a breakpoint changes.
 * Gives its width to the frames of its document that ask for it.
 */
const BreakpointsProvider: React.FC<BreakpointsProviderProps> = ({
  parentBasedIframe = false,
  children
}) => {
  const { values } = useTheme().breakpoints
  const own = useThemeBreakpoints()
  const parentWidth = useParentWidth(parentBasedIframe)
  useAnswerFramesWithWidth()

  const { isMobile, isTablet, isDesktop, isExtraLarge }: Breakpoints =
    parentWidth === null
      ? own
      : {
          isMobile: parentWidth < values.md,
          isTablet: parentWidth >= values.md && parentWidth < values.lg,
          isDesktop: parentWidth >= values.lg,
          isExtraLarge: parentWidth >= values.xl
        }
  const value = useMemo(
    () => ({ isMobile, isTablet, isDesktop, isExtraLarge }),
    [isMobile, isTablet, isDesktop, isExtraLarge]
  )
  return (
    <BreakpointsContext.Provider value={value}>
      {children}
    </BreakpointsContext.Provider>
  )
}

export default BreakpointsProvider
