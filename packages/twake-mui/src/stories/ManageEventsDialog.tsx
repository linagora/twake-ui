import {
  Autocomplete,
  Box,
  Chip,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import React, { ReactNode, useId, useState } from 'react'

import Avatar from '../components/Avatar/index.js'
import Widget, {
  WidgetFilter,
  WidgetProps
} from '../components/Widget/index.js'
import WidgetManageDialog from '../components/WidgetManageDialog/index.js'

/** What this app lets the user change. Another app may have other settings */
export interface EventsSettings {
  name: string
  filters: Suggestion[]
}

/** The widget only needs the label of its filters, the rest is for the field */
export interface Suggestion extends WidgetFilter {
  group?: string
  description?: string
  icon?: ReactNode
}

const initials = (text: string): React.ReactElement => (
  <Avatar size="xs">{text}</Avatar>
)

export const suggestions: Suggestion[] = [
  {
    id: 'michele',
    label: 'Michele Dupont',
    group: 'People',
    description: 'Linagora',
    icon: initials('MD')
  },
  {
    id: 'lea',
    label: 'Léa Bernard',
    group: 'People',
    description: 'Product',
    icon: initials('LB')
  },
  {
    id: 'launch',
    label: 'Product launch',
    group: 'Projects',
    description: 'Project',
    icon: initials('PL')
  },
  {
    id: 'design',
    label: '#design',
    group: 'Channels',
    description: 'Channel',
    icon: initials('#')
  }
]

const normalize = (text: string): string => text.trim().toLowerCase()

/**
 * Options matching a text, followed by the text itself as a keyword unless an
 * option already has this name
 */
const suggestFilters = (options: Suggestion[], text: string): Suggestion[] => {
  const query = normalize(text)
  if (!query) return options

  const matching = options.filter(({ label, description = '' }) =>
    [label, description].some(value => normalize(value).includes(query))
  )
  if (matching.some(({ label }) => normalize(label) === query)) return matching

  return [
    ...matching,
    {
      id: `keyword:${query}`,
      label: text.trim(),
      group: 'Keywords',
      description: 'Contains this text'
    }
  ]
}

/** Content of the widgets of the stories */
export const Placeholder = (): React.ReactElement => (
  <Box
    sx={{
      flex: '1 0 200px',
      borderRadius: '12px',
      backgroundColor: 'background.paper',
      display: 'grid',
      placeItems: 'center'
    }}
  >
    Any content
  </Box>
)

interface ManageEventsDialogProps {
  settings: EventsSettings
  /** Props of the widget that the dialog does not change */
  widget?: Pick<WidgetProps, 'icon' | 'badge' | 'size'>
  onClose: () => void
  onSave: (settings: EventsSettings) => void
}

/**
 * Example of the manage dialog of an app. The fields write in `draft` and the
 * preview reads it, so they stay in sync. The app only renders the dialog while
 * it is open: closing it without saving forgets the draft
 */
export const ManageEventsDialog = ({
  settings,
  widget,
  onClose,
  onSave
}: ManageEventsDialogProps): React.ReactElement => {
  const id = useId()
  const [draft, setDraft] = useState(settings)
  const name = draft.name.trim() || settings.name

  return (
    <WidgetManageDialog
      preview={
        <Widget {...widget} title={name} filters={draft.filters}>
          <Placeholder />
        </Widget>
      }
      onClose={onClose}
      onSave={() => onSave({ ...draft, name })}
    >
      <div>
        <Typography component="label" htmlFor={`${id}-name`} variant="h5">
          Name
        </Typography>
        <TextField
          id={`${id}-name`}
          className="u-mt-half"
          value={draft.name}
          placeholder="Name your widget"
          autoComplete="off"
          autoFocus
          fullWidth
          slotProps={{ htmlInput: { maxLength: 40 } }}
          onFocus={event => event.target.select()}
          onChange={event => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div>
        <Typography component="label" htmlFor={`${id}-filters`} variant="h5">
          Only show items matching
        </Typography>
        <Autocomplete
          id={`${id}-filters`}
          className="u-mt-half"
          multiple
          autoHighlight
          openOnFocus
          disableClearable
          filterSelectedOptions
          options={suggestions}
          value={draft.filters}
          noOptionsText="Everything is already selected"
          groupBy={option => option.group ?? ''}
          getOptionKey={option => option.id}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          filterOptions={(options, { inputValue }) =>
            suggestFilters(options, inputValue).filter(({ id }) =>
              draft.filters.every(filter => filter.id !== id)
            )
          }
          renderOption={({ key, ...optionProps }, option) => (
            <Stack
              component="li"
              key={key}
              {...optionProps}
              direction="row"
              sx={{ gap: 1 }}
            >
              {option.icon}
              <span className="u-ellipsis">{option.label}</span>
              <Typography
                variant="caption"
                sx={{
                  flexShrink: 0,
                  marginLeft: 'auto',
                  color: 'text.secondary'
                }}
              >
                {option.description}
              </Typography>
            </Stack>
          )}
          renderValue={(values, getItemProps) =>
            values.map((filter, index) => {
              const { key, ...itemProps } = getItemProps({ index })
              return (
                <Chip
                  key={key}
                  label={filter.label}
                  size="small"
                  {...itemProps}
                />
              )
            })
          }
          renderInput={params => (
            <TextField
              {...params}
              placeholder={
                draft.filters.length > 0
                  ? 'Add more…'
                  : 'People, projects, channels… (optional)'
              }
            />
          )}
          onChange={(_, filters) => setDraft({ ...draft, filters })}
        />
      </div>
    </WidgetManageDialog>
  )
}
