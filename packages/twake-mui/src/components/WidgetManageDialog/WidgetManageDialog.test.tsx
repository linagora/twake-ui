// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { I18n } from 'twake-i18n'

import WidgetManageDialog, { WidgetManageDialogProps } from './index.js'
import { theme } from '../../lib/theme.js'
import Widget from '../Widget/index.js'

afterEach(cleanup)

// Like an app, with the same state for the field and the preview
const App = (props: Partial<WidgetManageDialogProps>): React.ReactElement => {
  const [name, setName] = useState('Events')

  return (
    <WidgetManageDialog
      preview={<Widget title={name}>content</Widget>}
      onClose={vi.fn()}
      onSave={vi.fn()}
      {...props}
    >
      <input
        aria-label="Name"
        required
        value={name}
        onChange={event => setName(event.target.value)}
      />
    </WidgetManageDialog>
  )
}

const setup = (props: Partial<WidgetManageDialogProps> = {}): void => {
  render(
    <ThemeProvider theme={theme}>
      <I18n lang="en" dictRequire={() => ({})}>
        <App {...props} />
      </I18n>
    </ThemeProvider>
  )
}

const rename = (value: string): void => {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value } })
}

const getSaveButton = (): HTMLElement =>
  screen.getByRole('button', { name: 'Save' })

describe('WidgetManageDialog', () => {
  it('shows the state of the fields in a preview that cannot be reached', () => {
    setup()
    rename('My day')

    expect(screen.getByText('My day').closest('[inert]')).not.toBeNull()
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
  })

  it('saves once the fields are valid', () => {
    const onSave = vi.fn()
    setup({ onSave })

    rename('')
    fireEvent.click(getSaveButton())
    expect(onSave).not.toHaveBeenCalled()

    rename('My day')
    fireEvent.click(getSaveButton())
    expect(onSave).toHaveBeenCalledOnce()
  })

  it('does not save when saving is disabled', () => {
    const onSave = vi.fn()
    setup({ onSave, saveDisabled: true })

    fireEvent.submit(screen.getByLabelText('Name'))
    expect(getSaveButton()).toHaveProperty('disabled', true)
    expect(onSave).not.toHaveBeenCalled()
  })

  it('closes without saving', () => {
    const onSave = vi.fn()
    const onClose = vi.fn()
    setup({ onSave, onClose })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onClose).toHaveBeenCalledOnce()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('has no preview without a widget to show', () => {
    setup({ preview: undefined })

    expect(screen.queryByText('Preview')).toBeNull()
  })
})
