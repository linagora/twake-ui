import { tabsClasses } from '@mui/material/Tabs'
import { describe, expect, it } from 'vitest'

import { makeTheme } from '../src/lib/makeTheme'
import { overrides } from '../src/lib/overrides'

type Styles = Record<string, unknown>

describe('segmented Tabs', () => {
  const theme = makeTheme()
  const root = overrides.MuiTabs?.styleOverrides?.root as (props: {
    theme: typeof theme
  }) => Styles
  const indicator = (root({ theme })['&.segmented'] as Styles)[
    `& .${tabsClasses.indicator}`
  ] as Styles

  it('draws the selected pill in grey A900 at 90% in the dark scheme', () => {
    const dark = Object.entries(indicator).find(([selector]) =>
      selector.includes('dark')
    )?.[1] as Styles | undefined
    expect(dark?.backgroundColor).toBe(
      'color-mix(in srgb, var(--twake-palette-grey-A900) 90%, transparent)'
    )
  })

  it('emits the grey A900 variable in the dark scheme', () => {
    const emitted = theme
      .generateStyleSheets()
      .flatMap(sheet => Object.entries(sheet as Record<string, Styles>))
      .filter(([selector]) => selector.includes('dark'))
      .map(([, decls]) => decls['--twake-palette-grey-A900'])
    expect(emitted).toContain('#1C1B1F')
  })
})
