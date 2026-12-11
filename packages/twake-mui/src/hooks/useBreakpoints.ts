import { useTheme } from '@mui/material'
import { createContext, useContext } from 'react'

import { useSharedMediaQuery } from './useMediaQuery.js'

export type Breakpoints = {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  isExtraLarge: boolean
}

export const BreakpointsContext = createContext<Breakpoints | null>(null)

export const useThemeBreakpoints = (isEnabled = true): Breakpoints => {
  const { breakpoints } = useTheme()
  return {
    isMobile: useSharedMediaQuery({
      query: breakpoints.down('md'),
      isEnabled
    }),
    isTablet: useSharedMediaQuery({
      query: breakpoints.between('md', 'lg'),
      isEnabled
    }),
    isDesktop: useSharedMediaQuery({ query: breakpoints.up('lg'), isEnabled }),
    isExtraLarge: useSharedMediaQuery({
      query: breakpoints.up('xl'),
      isEnabled
    })
  }
}

/**
 * The breakpoints of the theme the window is in: from the closest
 * `BreakpointsProvider`, else read here through one `matchMedia` list per
 * breakpoint shared by the whole app
 */
export const useBreakpoints = (): Breakpoints => {
  const provided = useContext(BreakpointsContext)
  const own = useThemeBreakpoints(provided === null)
  return provided ?? own
}
