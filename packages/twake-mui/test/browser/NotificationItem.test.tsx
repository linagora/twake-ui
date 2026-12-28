import { ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import { I18n } from 'twake-i18n'

import NotificationItem from '../../src/components/NotificationPanel/NotificationItem'
import { theme } from '../../src/lib/theme'

// Real Chromium: whether a preview is cut depends on layout

const LONG =
  'The new homepage is ready, please have a look at it before the end of the week and tell us what you think about the colors, the wording and the order of the sections'

const Item = ({ preview }: { preview: string }): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <I18n lang="en" dictRequire={() => ({})}>
      <div style={{ width: 320 }}>
        <ul>
          <NotificationItem
            title="Alice Martin shared Website redesign"
            preview={preview}
            time="10m"
            onClick={() => {}}
          />
        </ul>
      </div>
    </I18n>
  </ThemeProvider>
)

describe('NotificationItem', () => {
  afterEach(cleanup)

  it('shows a preview cut at two lines in full on hover', async () => {
    render(<Item preview={LONG} />)
    const preview = screen.getByText(LONG)
    await userEvent.hover(preview)

    expect(preview.title).toBe(LONG)
  })

  it('gives no title to a preview that fits', async () => {
    render(<Item preview="Ready" />)
    const preview = screen.getByText('Ready')
    await userEvent.hover(preview)

    expect(preview.hasAttribute('title')).toBe(false)
  })

  it('keeps the same space on both sides without hover buttons', () => {
    render(<Item preview="Ready" />)
    const { paddingLeft, paddingRight } = getComputedStyle(
      screen.getByRole('button')
    )

    expect(paddingRight).toBe(paddingLeft)
  })
})
