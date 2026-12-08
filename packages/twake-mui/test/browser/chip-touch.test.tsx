import { Autocomplete, TextField, ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { Chip } from '../../src/components/Chip'
import { theme } from '../../src/lib/theme'

import { setTouch } from './helpers'

// Real Chromium as a touch screen: the delete icon of a chip takes a 44 × 44
// px target, and the chip keeps it off its neighbours. Touch emulation cannot
// be undone, so this file runs in the `browser-touch` project.
// Run: npx vitest run -c test/browser/vitest.config.ts

const noop = (): void => undefined

// Chips with no gap between them: One and Two on a line, Below under One
const renderChips = (size: 'small' | 'medium'): void => {
  render(
    <ThemeProvider theme={theme}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'start',
          padding: 24
        }}
      >
        <Chip label="One" size={size} onDelete={noop} />
        <Chip label="Two" size={size} onDelete={noop} />
        <div style={{ flexBasis: '100%' }} />
        <Chip label="Below, a longer one" size={size} onDelete={noop} />
      </div>
    </ThemeProvider>
  )
}

const chipOf = (label: string): HTMLElement => {
  const chip = screen.getByText(label).closest<HTMLElement>('.MuiChip-root')
  if (chip === null) throw new Error(`No chip for ${label}`)
  return chip
}

const deleteButtonOf = (label: string): HTMLElement => {
  const button = chipOf(label).querySelector<HTMLElement>('.MuiChip-deleteIcon')
  if (button === null) throw new Error(`No delete icon for ${label}`)
  return button
}

const hit = (x: number, y: number): Element | null =>
  document.elementFromPoint(x, y)

beforeAll(async () => {
  await setTouch(true)
})

afterEach(() => {
  cleanup()
})

describe.each([
  ['medium', 32],
  ['small', 26]
] as const)('a deletable %s chip on a touch screen', (size, buttonSize) => {
  it('keeps the size of its delete icon on screen', () => {
    expect(matchMedia('(pointer: coarse)').matches).toBe(true)
    renderChips(size)

    const rect = deleteButtonOf('One').getBoundingClientRect()
    expect(rect.width).toBe(buttonSize)
    expect(rect.height).toBe(buttonSize)
  })

  it('gives its delete icon a 44 px target', () => {
    renderChips(size)

    const button = deleteButtonOf('One')
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    for (const [dx, dy] of [
      [-21, 0],
      [21, 0],
      [0, -21],
      [0, 21]
    ]) {
      expect(button.contains(hit(x + dx, y + dy))).toBe(true)
    }
  })

  it('keeps that target off the chip after it and the chip below it', () => {
    renderChips(size)

    const next = chipOf('Two').getBoundingClientRect()
    const below = chipOf('Below, a longer one').getBoundingClientRect()

    expect(
      chipOf('Two').contains(hit(next.left + 0.5, next.top + next.height / 2))
    ).toBe(true)
    const button = deleteButtonOf('One').getBoundingClientRect()
    expect(
      chipOf('Below, a longer one').contains(
        hit(button.left + button.width / 2, below.top + 0.5)
      )
    ).toBe(true)
  })
})

// The tag rule of Autocomplete is as specific as a chip rule, and its styles
// may be inserted after the chip's
describe('a deletable chip in an Autocomplete on a touch screen', () => {
  it('keeps the margins of its touch target', () => {
    render(
      <ThemeProvider theme={theme}>
        <Autocomplete
          multiple
          options={['One', 'Two']}
          value={['One', 'Two']}
          renderValue={(values, getItemProps) =>
            values.map((value, index) => {
              const { key, ...itemProps } = getItemProps({ index })
              return <Chip key={key} label={value} {...itemProps} />
            })
          }
          renderInput={params => <TextField {...params} label="Members" />}
        />
      </ThemeProvider>
    )

    const style = getComputedStyle(chipOf('One'))
    expect(style.marginBlockStart).toBe('6px')
    expect(style.marginBlockEnd).toBe('6px')
    expect(style.marginInlineEnd).toBe('1px')
  })
})
