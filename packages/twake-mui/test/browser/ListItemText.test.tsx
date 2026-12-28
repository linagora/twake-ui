import { ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import ListItemText, {
  ListItemTextProps
} from '../../src/components/ListItemText'
import { theme } from '../../src/lib/theme'

// Real Chromium: whether a text is cut depends on layout

const LONG = 'Move the conversation to the trash folder of this account'

const Item = ({
  primary,
  ellipsis,
  slotProps
}: {
  primary: React.ReactNode
  ellipsis?: boolean
  slotProps?: ListItemTextProps['slotProps']
}): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <div style={{ width: 120 }}>
      <ListItemText
        primary={primary}
        secondary={primary}
        ellipsis={ellipsis}
        slotProps={slotProps}
      />
    </div>
  </ThemeProvider>
)

describe('ListItemText', () => {
  afterEach(cleanup)

  it('shows a cut text in full on hover', async () => {
    render(<Item primary={LONG} />)
    const [primary, secondary] = screen.getAllByText(LONG)
    await userEvent.hover(primary)
    expect(primary.title).toBe(LONG)
    await userEvent.hover(secondary)

    expect(secondary.title).toBe(LONG)
  })

  it('gives no title to a text that fits', async () => {
    render(<Item primary="Archive" />)
    const [primary] = screen.getAllByText('Archive')
    await userEvent.hover(primary)

    expect(primary.hasAttribute('title')).toBe(false)
  })

  it('drops the title when ellipsis is turned off under the pointer', async () => {
    const { rerender } = render(<Item primary={LONG} />)
    const [primary] = screen.getAllByText(LONG)
    await userEvent.hover(primary)
    expect(primary.title).toBe(LONG)
    rerender(<Item primary={LONG} ellipsis={false} />)

    expect(primary.hasAttribute('title')).toBe(false)
  })

  it('drops the title when the text changes under the pointer to one that fits', async () => {
    const { rerender } = render(<Item primary={LONG} />)
    const [primary] = screen.getAllByText(LONG)
    await userEvent.hover(primary)
    expect(primary.title).toBe(LONG)
    rerender(<Item primary="Archive" />)

    expect(primary.hasAttribute('title')).toBe(false)
  })

  it('renders NaN as a text', () => {
    render(<Item primary={NaN} />)

    expect(screen.getAllByText('NaN')).toHaveLength(2)
  })

  it('keeps the title of a JSX text when its parent renders again', async () => {
    const { rerender } = render(<Item primary={<span>{LONG}</span>} />)
    const [text] = screen.getAllByText(LONG)
    await userEvent.hover(text)
    rerender(<Item primary={<span>{LONG}</span>} />)

    expect(text.parentElement?.title).toBe(LONG)
  })

  it('follows a text that changes under the pointer and is still cut', async () => {
    const { rerender } = render(<Item primary={LONG} />)
    const [primary] = screen.getAllByText(LONG)
    await userEvent.hover(primary)
    rerender(<Item primary={`${LONG} (2)`} />)

    expect(primary.title).toBe(`${LONG} (2)`)
  })

  it('shows a cut text in full when the primary slot is an object', async () => {
    render(<Item primary={LONG} slotProps={{ primary: { noWrap: true } }} />)
    const [primary] = screen.getAllByText(LONG)
    await userEvent.hover(primary)

    expect(primary.title).toBe(LONG)
  })

  it('keeps the title a slot sets', async () => {
    render(
      <Item
        primary={LONG}
        slotProps={{ primary: { noWrap: true, title: 'Own title' } }}
      />
    )
    const [primary] = screen.getAllByText(LONG)
    await userEvent.hover(primary)

    expect(primary.title).toBe('Own title')
  })

  const clamp = (lines: number, lineHeight?: number): object => ({
    sx: {
      display: '-webkit-box',
      WebkitLineClamp: lines,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      lineHeight
    }
  })

  it('shows a text cut over several lines in full on hover', async () => {
    render(
      <Item
        primary={`${LONG} ${LONG}`}
        ellipsis={false}
        slotProps={{ primary: clamp(2), secondary: clamp(2) }}
      />
    )
    const [primary] = screen.getAllByText(`${LONG} ${LONG}`)
    await userEvent.hover(primary)

    expect(primary.title).toBe(`${LONG} ${LONG}`)
  })

  it('gives no title to a text of one line, whatever its line height', async () => {
    render(
      <Item
        primary="Archive"
        ellipsis={false}
        slotProps={{ primary: clamp(2, 1.9), secondary: clamp(2, 1.9) }}
      />
    )
    const [primary] = screen.getAllByText('Archive')
    await userEvent.hover(primary)

    expect(primary.hasAttribute('title')).toBe(false)
  })
})
