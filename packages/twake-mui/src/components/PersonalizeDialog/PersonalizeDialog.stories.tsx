import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'
import { screen, userEvent } from 'storybook/test'

import { Picture, Rows } from '../../stories/previews.js'
import OptionCards from '../OptionCards/index.js'
import PersonalizeDialog, { PersonalizeStep } from './index.js'

/** Twake Chat's way: live previews that follow the choice */
const useLiveSteps = (): PersonalizeStep[] => {
  const [density, setDensity] = useState('airy')
  const [order, setOrder] = useState('recent')
  return [
    {
      id: 'density',
      title: 'Density',
      description: 'Choose how the app looks.',
      content: (
        <OptionCards
          label="Density"
          value={density}
          choices={[
            { value: 'airy', label: 'Airy', preview: <Rows count={3} /> },
            { value: 'compact', label: 'Compact', preview: <Rows count={5} /> }
          ]}
          onChange={setDensity}
        />
      )
    },
    {
      id: 'order',
      title: 'Room list',
      description: 'Choose how the app looks.',
      content: (
        <OptionCards
          label="Room list"
          value={order}
          choices={[
            {
              value: 'recent',
              label: 'Most recent first',
              preview: <Rows count={4} />
            },
            {
              value: 'sections',
              label: 'By category',
              preview: <Rows count={2} />
            }
          ]}
          onChange={setOrder}
        />
      )
    }
  ]
}

/** Twake Mail's way: a picture of each option */
const pictureStep = (id: string, title: string): PersonalizeStep => ({
  id,
  title,
  description: 'Choose how the app looks.',
  content: (
    <OptionCards
      label={title}
      value="on"
      choices={[
        { value: 'off', label: 'Off', preview: <Picture alt="As it is" /> },
        { value: 'on', label: 'On', preview: <Picture alt="Changed" /> }
      ]}
      onChange={() => undefined}
    />
  )
})

const pictureSteps = [
  pictureStep('highlight', 'Highlight unread emails'),
  pictureStep('pane', 'Reading pane'),
  pictureStep('density', 'Density')
]

const LiveDialog = (): React.JSX.Element => {
  const steps = useLiveSteps()
  const [seen, setSeen] = useState<string[]>([])
  return (
    <PersonalizeDialog
      title="Make the app yours"
      steps={steps}
      seen={seen}
      closeOnEscape
      onSeen={setSeen}
    />
  )
}

const meta: Meta<typeof PersonalizeDialog> = {
  title: 'PersonalizeDialog',
  component: PersonalizeDialog,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' }
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <LiveDialog />
}

export const Screenshot: Story = {
  tags: ['argos'],
  render: () => (
    <PersonalizeDialog
      title="Make the app yours"
      steps={pictureSteps}
      seen={[]}
      onSeen={() => undefined}
    />
  )
}

/** The middle step, with Back and Next */
export const ScreenshotMiddleStep: Story = {
  tags: ['argos'],
  render: Screenshot.render,
  play: async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }))
    await screen.findByText('Step 2 of 3')
  }
}
