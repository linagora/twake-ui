import type { SxProps, Theme } from '@mui/material/styles'

import type { ColorListPalette } from '../../lib/types.js'

export const COLORS = [
  '#273891',
  '#7E57E3',
  '#9E83E8',
  '#91CEF6',
  '#2D83FF', // file-folder color, don't remove it
  '#006BD8',
  '#038199',
  '#51B588',
  '#457D6C',
  '#1EBBCC',
  '#E0465C',
  '#ED20A4',
  '#ED768D',
  '#B85B17',
  '#EDA91D',
  '#BA8144',
  '#ED916B',
  '#EDC661',
  '#131326',
  '#646580'
]

/** The name of the high contrast variant of a ColorList colour, by colour */
const CONTRAST_COLOR_NAMES: Partial<Record<string, keyof ColorListPalette>> = {
  '#7E57E3': 'purple',
  '#9E83E8': 'lavender',
  '#038199': 'teal',
  '#51B588': 'green',
  '#1EBBCC': 'turquoise',
  '#E0465C': 'red',
  '#ED20A4': 'magenta',
  '#ED768D': 'pink',
  '#EDA91D': 'amber',
  '#BA8144': 'tan',
  '#ED916B': 'salmon',
  '#EDC661': 'yellow'
}

/** Styles that paint a ColorList colour with its high contrast variant, when it has one */
export const makeContrastColorSx =
  (color: string): SxProps<Theme> =>
  theme => {
    const name = CONTRAST_COLOR_NAMES[color.toUpperCase()]
    return name
      ? theme.applyStyles('contrast', {
          background: theme.vars.palette.colorList[name]
        })
      : {}
  }

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

/** `#RRGGBB` in capitals for a 3 or 6 digit hexadecimal color, else null */
export const toHex = (text: string): string | null => {
  const digits = HEX.exec(text.trim())?.[1]
  if (digits === undefined) return null
  const full =
    digits.length === 3 ? digits.replace(/./g, digit => digit + digit) : digits
  return `#${full.toUpperCase()}`
}
