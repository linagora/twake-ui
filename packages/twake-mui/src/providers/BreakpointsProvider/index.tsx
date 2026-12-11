import React, { ReactNode, useMemo } from 'react'

import {
  BreakpointsContext,
  useThemeBreakpoints
} from '../../hooks/useBreakpoints.js'

export interface BreakpointsProviderProps {
  children?: ReactNode
}

/**
 * Reads the breakpoints once for its children: a `useBreakpoints` below it
 * subscribes to nothing, and renders again only when a breakpoint changes
 */
const BreakpointsProvider: React.FC<BreakpointsProviderProps> = ({
  children
}) => {
  const { isMobile, isTablet, isDesktop, isExtraLarge } = useThemeBreakpoints()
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
