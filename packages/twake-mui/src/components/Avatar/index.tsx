import {
  Avatar as MuiAvatar,
  AvatarProps as MuiAvatarProps
} from '@mui/material'
import { styled } from '@mui/material/styles'
import cx from 'classnames'
import React from 'react'

import { colorMapping, nameToColor, supportedColors } from './helpers.js'

export type AvatarSize = 'xs' | 's' | 'm' | 'l' | 'xl'

export interface AvatarProps extends Omit<MuiAvatarProps, 'color'> {
  color?: string
  size?: AvatarSize | number
  textColor?: string
  border?: boolean
  innerBorder?: boolean
  disabled?: boolean
  display?: 'initial' | 'inline'
}

type SupportedColor = (typeof supportedColors)[number]

const isSupportedColor = (color: string): color is SupportedColor =>
  (supportedColors as readonly string[]).includes(color)

interface StyledAvatarProps {
  background?: string
  supportedColor?: SupportedColor
  textColor?: string
  customSize?: number
}

const transientProps = [
  'background',
  'supportedColor',
  'textColor',
  'customSize'
]

const StyledAvatar = styled(MuiAvatar, {
  shouldForwardProp: prop => !transientProps.includes(String(prop))
})<StyledAvatarProps>(
  ({ theme, background, supportedColor, textColor, customSize }) => ({
    ...(customSize && {
      width: customSize,
      height: customSize,
      fontSize: customSize / 2
    }),
    // The text stays white on a coloured avatar whatever the mode
    ...(background && { background, color: '#fff' }),
    // High contrast trades the pastel gradient for a solid colour white
    // text reads on
    ...(supportedColor &&
      theme.applyStyles('contrast', {
        background: theme.vars.palette.avatar[supportedColor]
      })),
    ...(textColor && { color: textColor })
  })
)

const Avatar: React.FC<AvatarProps> = ({
  className,
  color,
  size = 'm',
  textColor,
  border,
  innerBorder,
  disabled,
  display = 'initial',
  children,
  ...props
}) => {
  const isCustomSize = typeof size === 'number'
  const nameColor = typeof children === 'string' ? nameToColor(children) : ''
  const madeColor = color === 'none' ? '' : color || nameColor

  return (
    <StyledAvatar
      className={cx(className, {
        [`size-${size}`]: !isCustomSize,
        disabled,
        border,
        innerBorder,
        displayInline: display === 'inline'
      })}
      customSize={isCustomSize ? size : undefined}
      background={
        madeColor ? (colorMapping[madeColor] ?? madeColor) : undefined
      }
      supportedColor={
        madeColor && isSupportedColor(madeColor) ? madeColor : undefined
      }
      textColor={textColor}
      {...props}
    >
      {children}
    </StyledAvatar>
  )
}

export default Avatar
