// @vitest-environment jsdom
import { DialogTitle, ThemeProvider } from '@mui/material'
import { cleanup, render } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import Dialog, { DialogProps } from './index.js'
import { theme } from '../../lib/theme.js'

// The drag itself needs a real pointer: test/browser/Dialog-drag.test.tsx

afterEach(cleanup)

const setup = (props: Partial<DialogProps>): void => {
  render(
    <ThemeProvider theme={theme}>
      <Dialog open aria-labelledby="title" {...props}>
        <DialogTitle id="title">Title</DialogTitle>
      </Dialog>
    </ThemeProvider>
  )
}

describe('Dialog', () => {
  it('keeps draggable off the DOM', () => {
    setup({ draggable: true })

    expect(document.querySelector('[draggable]')).toBe(null)
  })
})
