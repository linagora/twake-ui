// @vitest-environment jsdom
import { DialogTitle, ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import DialogDragHandle from './DialogDragHandle.js'
import Dialog, { DialogProps } from './index.js'
import { theme } from '../../lib/theme.js'

// The drag itself needs a real pointer: test/browser/Dialog-drag.test.tsx

afterEach(cleanup)

const setup = (props: Partial<DialogProps>): void => {
  render(
    <ThemeProvider theme={theme}>
      <Dialog open aria-labelledby="title" {...props}>
        <DialogTitle id="title">Title</DialogTitle>
        <DialogDragHandle data-testid="handle" className="bar">
          Handle
        </DialogDragHandle>
      </Dialog>
    </ThemeProvider>
  )
}

describe('Dialog', () => {
  it('keeps draggable off the DOM', () => {
    setup({ draggable: true })

    expect(document.querySelector('[draggable]')).toBe(null)
  })

  it('renders its drag handle with its children and class', () => {
    setup({ draggable: true })

    const handle = screen.getByTestId('handle')
    expect(handle.textContent).toBe('Handle')
    expect(handle.classList.contains('bar')).toBe(true)
    expect(handle.classList.contains('DialogDragHandle-root')).toBe(true)
  })

  it('keeps the paper styles of MUI', () => {
    setup({ draggable: true })

    expect(
      screen.getByRole('dialog').classList.contains('MuiDialog-paper')
    ).toBe(true)
  })
})
