import { ThemeProvider } from '@mui/material'
import { cleanup, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { I18n } from 'twake-i18n'

import MemberAutocomplete from '../../src/components/MemberAutocomplete'
import { Member } from '../../src/components/MemberRow/types'
import { theme } from '../../src/lib/theme'

import '@linagora/twake-css/dist/utils.css'

// Real Chromium: the field must really collapse for the button under it to move

const makeMember = (email: string): Member => ({
  id: email,
  name: email,
  email
})

const getMembersFromText = (text: string): Member[] =>
  text.includes('@') ? [makeMember(text)] : []

// Long enough to fill a line of the field, whatever the font
const makeLongEmail = (id: string): string =>
  `hard-coded-example-of-a-very-long-email-address-${id}@example.com`

// More than the field shows once it loses the focus
const members = [1, 2, 3, 4, 5, 6].map(n => makeMember(makeLongEmail(`${n}`)))

interface FieldProps {
  onSubmit: (members: Member[]) => void
}

const Field = ({ onSubmit }: FieldProps): React.ReactElement => {
  const [value, setValue] = useState(members)
  return (
    <ThemeProvider theme={theme}>
      <I18n lang="en" dictRequire={() => ({})}>
        <MemberAutocomplete
          value={value}
          getMembersFromText={getMembersFromText}
          onChange={setValue}
          onSubmit={(): void => onSubmit(value)}
        />
      </I18n>
    </ThemeProvider>
  )
}

describe('MemberAutocomplete on mobile', () => {
  beforeAll(async () => {
    await page.viewport(393, 712)
  })

  afterEach(cleanup)

  it('sends on the first click when the focused field shows more members than at rest', async () => {
    const onSubmit = vi.fn()
    render(<Field onSubmit={onSubmit} />)

    const sendButton = screen.getByRole('button', { name: 'Send' })
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(sendButton)

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith(members)
    expect(document.activeElement).toBe(sendButton)
  })

  it('sends a typed email with the picked members on the first click', async () => {
    const onSubmit = vi.fn()
    render(<Field onSubmit={onSubmit} />)

    await userEvent.fill(screen.getByRole('combobox'), makeLongEmail('typed'))
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith([
      ...members,
      makeMember(makeLongEmail('typed'))
    ])
  })
})
