import { Stack } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'

import { Picture, Rows } from '../../stories/previews.js'
import OptionCards, { OptionCardsProps } from './index.js'

const livePreviews: OptionCardsProps['choices'] = [
  { value: 'airy', label: 'Airy', preview: <Rows count={3} /> },
  { value: 'compact', label: 'Compact', preview: <Rows count={5} /> }
]

const pictures: OptionCardsProps['choices'] = [
  { value: 'off', label: 'Off', preview: <Picture alt="The list as it is" /> },
  { value: 'on', label: 'On', preview: <Picture alt="The list highlighted" /> }
]

const Controlled = (): React.JSX.Element => {
  const [value, setValue] = useState('airy')
  return (
    <OptionCards
      label="Density"
      value={value}
      choices={livePreviews}
      onChange={setValue}
    />
  )
}

const meta: Meta<typeof OptionCards> = {
  title: 'OptionCards',
  component: OptionCards,
  tags: ['autodocs']
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <Controlled />
}

export const Screenshot: Story = {
  tags: ['argos'],
  render: () => (
    <Stack spacing={4}>
      <section>
        <h3>Live previews</h3>
        <OptionCards
          label="Density"
          value="airy"
          choices={livePreviews}
          onChange={() => undefined}
        />
      </section>
      <section>
        <h3>Pictures</h3>
        <OptionCards
          label="Highlight"
          value="on"
          choices={pictures}
          onChange={() => undefined}
        />
      </section>
    </Stack>
  )
}
