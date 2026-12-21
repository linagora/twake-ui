import { Box, Stack } from '@mui/material'
import React from 'react'

import image from './images/mountains.png'

/** A live preview: rows of a list, `count` of them, hidden from assistive technologies */
export const Rows = ({ count }: { count: number }): React.JSX.Element => (
  <Stack spacing={0.5} aria-hidden="true">
    {Array.from({ length: count }, (_, index) => (
      <Box
        key={index}
        sx={{ height: 12, borderRadius: 1, bgcolor: 'action.selected' }}
      />
    ))}
  </Stack>
)

/** A picture preview, named by `alt` */
export const Picture = ({ alt }: { alt: string }): React.JSX.Element => (
  <Box
    component="img"
    src={image}
    alt={alt}
    loading="lazy"
    sx={{ width: '100%', aspectRatio: '8 / 5', objectFit: 'cover' }}
  />
)
