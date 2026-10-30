import {
  ButtonBase,
  ImageList,
  ImageListItem,
  ImageListProps,
  imageListItemClasses
} from '@mui/material'
import { styled } from '@mui/material/styles'
import React from 'react'

import { Icon, Check, Palette } from '@linagora/twake-icons'

import { useBreakpoints } from '../../hooks/useBreakpoints.js'
import Avatar from '../Avatar/index.js'
import { COLORS, makeContrastColorSx } from './helpers.js'

const sizes = {
  small: { avatar: 21, icon: 10, cols: 7, gap: 5 },
  medium: { avatar: 41, icon: 16, cols: 5, gap: 16 }
}

const ColorListRoot = styled(ImageList)({
  margin: 0,
  [`& .${imageListItemClasses.root}`]: { alignItems: 'center' }
})

export type ColorListSize = keyof typeof sizes

export interface ColorListProps extends Omit<
  ImageListProps,
  'children' | 'onClick'
> {
  /** Defaults to `medium` on mobile and `small` otherwise */
  size?: ColorListSize
  selectedColor?: string
  /** Hexadecimal colors drawn after `COLORS`, those already in it left out */
  extraColors?: readonly string[]
  /** Accessible name of a color. Defaults to its hexadecimal code */
  getColorLabel?: (color: string) => string
  customColorProps?: {
    enabled?: boolean
    onClick?: React.MouseEventHandler<HTMLButtonElement>
    'aria-label'?: string
    'aria-pressed'?: boolean
    'data-testid'?: string
  }
  /** Called with the light hexadecimal value of the colour, in every scheme */
  onClick?: (color: string) => void
}

const ColorList: React.FC<ColorListProps> = ({
  size,
  selectedColor,
  extraColors = [],
  getColorLabel,
  customColorProps,
  onClick,
  ...props
}) => {
  const { enabled: isCustomEnabled, ...customButtonProps } =
    customColorProps ?? {}
  const colors = [
    ...new Set([...COLORS, ...extraColors.map(color => color.toUpperCase())])
  ]
  const { isMobile } = useBreakpoints()
  const { avatar, icon, cols, gap } =
    sizes[size ?? (isMobile ? 'medium' : 'small')]

  return (
    <ColorListRoot cols={cols} rowHeight={avatar} gap={gap} {...props}>
      {colors.map(color => (
        <ImageListItem key={color}>
          <ButtonBase
            component="div"
            className="u-bdrs-circle"
            aria-label={getColorLabel?.(color) ?? color}
            aria-pressed={selectedColor?.toUpperCase() === color}
            onClick={() => onClick?.(color)}
          >
            <Avatar color={color} size={avatar} sx={makeContrastColorSx(color)}>
              {selectedColor?.toUpperCase() === color ? (
                <Icon icon={Check} size={icon} />
              ) : (
                ' '
              )}
            </Avatar>
          </ButtonBase>
        </ImageListItem>
      ))}
      {isCustomEnabled && (
        <ImageListItem>
          <ButtonBase
            {...customButtonProps}
            sx={{
              width: avatar,
              height: avatar,
              borderRadius: '50%',
              border: '1px solid transparent',
              backgroundImage:
                'linear-gradient(#fff, #fff), conic-gradient(from 0deg, #FB2C36, #AD46FF, #2B7FFF, #FB2C36)',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box'
            }}
          >
            <Icon icon={Palette} size={icon} color="#000" />
          </ButtonBase>
        </ImageListItem>
      )}
    </ColorListRoot>
  )
}

export default ColorList
