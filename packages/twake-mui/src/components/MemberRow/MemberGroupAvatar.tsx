import React from 'react'

import { Icon, Peoples } from '@linagora/twake-icons'

import Avatar, { AvatarSize } from '../Avatar/index.js'
import { colorToGradient } from '../Avatar/helpers.js'
import { COLORS, makeContrastColorSx } from '../ColorList/helpers.js'

const DEFAULT_COLOR = COLORS[4]

export interface MemberGroupAvatarProps {
  size?: AvatarSize | number
  /** Hex color of the group, as `#RRGGBB` */
  color?: string
  className?: string
}

/** Avatar of a group of members */
const MemberGroupAvatar = ({
  size,
  color = DEFAULT_COLOR,
  className
}: MemberGroupAvatarProps): React.JSX.Element => (
  <Avatar
    size={size}
    color={colorToGradient(color)}
    className={className}
    sx={makeContrastColorSx(color)}
  >
    <Icon icon={Peoples} />
  </Avatar>
)

export default MemberGroupAvatar
