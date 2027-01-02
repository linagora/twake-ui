import { Button, ThemeProvider } from '@mui/material'
import { act, cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { I18n } from 'twake-i18n'

import Dialog from '../../src/components/Dialog/index.js'
import DialogDragHandle from '../../src/components/Dialog/DialogDragHandle.js'
import ConfirmDialog from '../../src/components/Dialogs/ConfirmDialog.js'
import IllustrationDialog from '../../src/components/Dialogs/IllustrationDialog.js'
import StandardDialog from '../../src/components/Dialogs/StandardDialog.js'
import PersonalizeDialog from '../../src/components/PersonalizeDialog/index.js'
import { theme } from '../../src/lib/theme'

// Real Chromium and a real mouse: the dialogs built on Dialog

const sections = { open: true, title: 'Title', content: 'Content' }

const show = async (dialog: React.ReactElement): Promise<HTMLElement> => {
  render(<ThemeProvider theme={theme}>{dialog}</ThemeProvider>)
  const paper = await screen.findByRole('dialog')
  // Grow scales the dialog as it opens: it is measured once settled
  await act(() =>
    Promise.all(document.getAnimations().map(({ finished }) => finished))
  )
  return paper
}

const HANDLES = '.MuiDialogTitle-root, .DialogDragHandle-root'

/** Drags the title or the handle, and returns how far the paper moved */
const drag = async (
  paper: HTMLElement,
  handle = paper.querySelector<HTMLElement>(HANDLES)!,
  from = { x: 5, y: 5 }
): Promise<{ x: number; y: number }> => {
  const before = paper.getBoundingClientRect()
  await userEvent.dragAndDrop(handle, handle, {
    sourcePosition: from,
    targetPosition: { x: from.x - 60, y: from.y + 20 },
    force: true,
    steps: 5
  })
  const after = paper.getBoundingClientRect()
  return {
    x: Math.round(after.x - before.x),
    y: Math.round(after.y - before.y)
  }
}

beforeEach(async () => {
  await page.viewport(1280, 800)
})

afterEach(cleanup)

it('does not move a dialog that has no title nor handle', async () => {
  const onClick = vi.fn()
  const paper = await show(
    <StandardDialog
      open
      draggable
      disableGutters
      content={<Button onClick={onClick}>Top</Button>}
    />
  )
  const button = screen.getByRole('button', { name: 'Top' })

  expect(await drag(paper, paper, { x: 200, y: 10 })).toEqual({ x: 0, y: 0 })

  await userEvent.click(button, { position: { x: 10, y: 4 } })
  expect(onClick).toHaveBeenCalledTimes(1)
})

it('selects nothing on its way', async () => {
  const paper = await show(
    <Dialog open draggable>
      <DialogDragHandle>Handle</DialogDragHandle>
      <iframe title="frame" srcDoc="<p>Frame</p>" height={300} />
      <p>Content</p>
    </Dialog>
  )
  const handle = screen.getByText('Handle')

  // Stopped by the bottom of the window: the pointer leaves the paper behind
  await userEvent.dragAndDrop(handle, handle, {
    sourcePosition: { x: 100, y: 5 },
    targetPosition: { x: 160, y: 700 },
    force: true,
    steps: 20
  })

  expect(paper.getBoundingClientRect().bottom).toBeCloseTo(innerHeight, 0)
  expect(getSelection()?.type).not.toBe('Range')
})

it('drags an illustration without the native drag of its image', async () => {
  const paper = await show(
    <IllustrationDialog
      {...sections}
      title={
        <img
          alt="Illustration"
          width={200}
          height={200}
          src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
        />
      }
      draggable
    />
  )

  expect(await drag(paper, screen.getByAltText('Illustration'))).toEqual({
    x: -60,
    y: 20
  })
})

it('moves a draggable PersonalizeDialog by its title', async () => {
  const paper = await show(
    <I18n lang="en" dictRequire={() => ({})}>
      <PersonalizeDialog
        title="Title"
        steps={[{ id: 'a', title: 'A', description: 'About', content: null }]}
        seen={[]}
        draggable
        onSeen={vi.fn()}
      />
    </I18n>
  )

  expect(await drag(paper)).toEqual({ x: -60, y: 20 })
})

it('does not move a small dialog on mobile', async () => {
  await page.viewport(375, 667)
  const paper = await show(<ConfirmDialog {...sections} draggable />)

  expect(await drag(paper)).toEqual({ x: 0, y: 0 })
})
