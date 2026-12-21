import { Card, Radio, RadioGroup, Typography } from '@mui/material'
import React from 'react'

export interface OptionCardsChoice {
  value: string
  label: string
  /**
   * Drawn under the label, inside the label of the radio: a live preview must
   * be `inert` or `aria-hidden`, or its text joins the name of the radio; a
   * picture keeps its `alt`, read before the label
   */
  preview: React.ReactNode
  'data-testid'?: string
}

export interface OptionCardsProps {
  /** Names the group for assistive technologies */
  label: string
  value: string
  choices: readonly OptionCardsChoice[]
  onChange: (value: string) => void
}

/** Options shown as cards, the whole card choosing its option */
const OptionCards = ({
  label,
  value,
  choices,
  onChange
}: OptionCardsProps): React.JSX.Element => (
  <RadioGroup
    aria-label={label}
    value={value}
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
      alignItems: 'start'
    }}
    onChange={(_event, next) => {
      onChange(next)
    }}
  >
    {choices.map(choice => (
      <Card
        key={choice.value}
        component="label"
        variant="outlined"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          minWidth: 0,
          p: 1,
          cursor: 'pointer',
          ...(choice.value === value ? { borderColor: 'primary.main' } : {})
        }}
      >
        <Typography
          component="span"
          sx={{ display: 'flex', alignItems: 'center' }}
        >
          <Radio
            value={choice.value}
            slotProps={{
              // The input slot type has no data-* attributes
              input: { 'data-testid': choice['data-testid'] } as object
            }}
          />
          {choice.label}
        </Typography>
        {choice.preview}
      </Card>
    ))}
  </RadioGroup>
)

export default OptionCards
