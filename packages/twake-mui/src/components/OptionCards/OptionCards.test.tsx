// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import OptionCards from './index.js'

afterEach(cleanup)

describe('OptionCards', () => {
  it('chooses an option from its preview', () => {
    const onChange = vi.fn()
    render(
      <OptionCards
        label="Density"
        value="airy"
        choices={[
          { value: 'airy', label: 'Airy', preview: <span>Airy preview</span> },
          {
            value: 'compact',
            label: 'Compact',
            preview: <span>Compact preview</span>
          }
        ]}
        onChange={onChange}
      />
    )

    fireEvent.click(screen.getByText('Compact preview'))

    expect(onChange).toHaveBeenCalledWith('compact')
  })
})
