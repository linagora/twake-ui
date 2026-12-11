import { Button, ThemeProvider } from '@mui/material'
import { act, cleanup, render, screen } from '@testing-library/react'
import React, { useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Cloud } from '@linagora/twake-icons'
import { I18n } from 'twake-i18n'

import Dialog from '../../src/components/Dialog/index.js'
import DialogDragHandle from '../../src/components/Dialog/DialogDragHandle.js'
import ConfirmDialog from '../../src/components/Dialogs/ConfirmDialog.js'
import FixedActionsDialog from '../../src/components/Dialogs/FixedActionsDialog.js'
import FixedDialog from '../../src/components/Dialogs/FixedDialog.js'
import IllustrationDialog from '../../src/components/Dialogs/IllustrationDialog.js'
import InstallFlagshipAppDialog from '../../src/components/Dialogs/InstallFlagshipAppDialog.js'
import PermissionDialog from '../../src/components/Dialogs/PermissionDialog.js'
import ShortcutDialog from '../../src/components/Dialogs/ShortcutDialog.js'
import StandardDialog from '../../src/components/Dialogs/StandardDialog.js'
import NestedSelectResponsive from '../../src/components/NestedSelect/NestedSelectResponsive.js'
import SpotModal from '../../src/components/SpotModal/index.js'
import { theme } from '../../src/lib/theme'
import AlertProvider from '../../src/providers/AlertProvider/index.js'
import ConfirmDialogProvider from '../../src/providers/ConfirmDialogProvider/index.js'
import { useConfirmDialog } from '../../src/providers/ConfirmDialogProvider/useConfirmDialog.js'

// Real Chromium and a real mouse: every dialog of the package moves by its title

const noop = (): void => undefined

const ConfirmOnMount = ({ draggable }: { draggable: boolean }): null => {
  const { showConfirmDialog } = useConfirmDialog()
  useEffect(() => {
    showConfirmDialog({ title: 'Title', content: 'Content', draggable })
  }, [showConfirmDialog, draggable])
  return null
}

const sections = { open: true, title: 'Title', content: 'Content' }

const dialogs: Record<string, (draggable: boolean) => React.ReactElement> = {
  Dialog: draggable => (
    <Dialog open draggable={draggable}>
      <DialogDragHandle>Handle</DialogDragHandle>
      <p>Content</p>
    </Dialog>
  ),
  StandardDialog: draggable => (
    <StandardDialog {...sections} draggable={draggable} />
  ),
  ConfirmDialog: draggable => (
    <ConfirmDialog {...sections} draggable={draggable} />
  ),
  FixedDialog: draggable => <FixedDialog {...sections} draggable={draggable} />,
  FixedActionsDialog: draggable => (
    <FixedActionsDialog {...sections} draggable={draggable} />
  ),
  IllustrationDialog: draggable => (
    <IllustrationDialog {...sections} draggable={draggable} />
  ),
  PermissionDialog: draggable => (
    <PermissionDialog {...sections} icon={Cloud} draggable={draggable} />
  ),
  InstallFlagshipAppDialog: draggable => (
    <InstallFlagshipAppDialog draggable={draggable} />
  ),
  ShortcutDialog: draggable => (
    <ShortcutDialog onSave={noop} onClose={noop} draggable={draggable} />
  ),
  SpotModal: draggable => (
    <SpotModal
      open
      title="Title"
      inputLabel="Search"
      value=""
      onChange={noop}
      draggable={draggable}
    />
  ),
  NestedSelectResponsive: draggable => (
    <NestedSelectResponsive
      title="Title"
      options={{ children: [{ title: 'Option' }] }}
      isSelected={() => false}
      onSelect={noop}
      draggable={draggable}
    />
  ),
  ConfirmDialogProvider: draggable => (
    <ConfirmDialogProvider>
      <ConfirmOnMount draggable={draggable} />
    </ConfirmDialogProvider>
  )
}

const show = async (dialog: React.ReactElement): Promise<HTMLElement> => {
  render(
    <ThemeProvider theme={theme}>
      <I18n lang="en" dictRequire={() => ({})}>
        <AlertProvider>{dialog}</AlertProvider>
      </I18n>
    </ThemeProvider>
  )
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

describe.each(Object.entries(dialogs))('%s', (_, renderDialog) => {
  it('moves when draggable', async () => {
    const paper = await show(renderDialog(true))

    expect(await drag(paper)).toEqual({ x: -60, y: 20 })
  })

  it('stays in place by default', async () => {
    const paper = await show(renderDialog(false))

    expect(await drag(paper)).toEqual({ x: 0, y: 0 })
  })
})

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

it('does not move a small dialog on mobile', async () => {
  await page.viewport(375, 667)
  const paper = await show(<ConfirmDialog {...sections} draggable />)

  expect(await drag(paper)).toEqual({ x: 0, y: 0 })
})
