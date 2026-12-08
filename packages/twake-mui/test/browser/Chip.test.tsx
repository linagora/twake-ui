import { ThemeProvider, createTheme } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { Chip } from '../../src/components/Chip'
import { theme } from '../../src/lib/theme'

// The theme writes the margins of the delete icon as logical properties, for
// RTL: in LTR, with a mouse, they must stay those of MUI.
// Run: npx vitest run -c test/browser/vitest.config.ts

const noop = (): void => undefined

const deleteIconMargins = (
  chipTheme: Parameters<typeof ThemeProvider>[0]['theme'],
  size: 'small' | 'medium',
  variant: 'filled' | 'outlined'
): [string, string] => {
  render(
    <ThemeProvider theme={chipTheme}>
      <Chip label="Chip" size={size} variant={variant} onDelete={noop} />
    </ThemeProvider>
  )
  const icon = screen
    .getByText('Chip')
    .closest('.MuiChip-root')
    ?.querySelector('.MuiChip-deleteIcon')
  if (!icon) throw new Error('No delete icon')
  const style = getComputedStyle(icon)
  const margins: [string, string] = [style.marginLeft, style.marginRight]
  cleanup()
  return margins
}

afterEach(() => {
  cleanup()
})

describe.each([
  ['medium', 'filled'],
  ['medium', 'outlined'],
  ['small', 'filled'],
  ['small', 'outlined']
] as const)('the delete icon of a %s %s chip', (size, variant) => {
  it("keeps MUI's margins in LTR", () => {
    expect(matchMedia('(pointer: coarse)').matches).toBe(false)

    expect(deleteIconMargins(theme, size, variant)).toEqual(
      deleteIconMargins(createTheme(), size, variant)
    )
  })
})
