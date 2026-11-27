import { Menu as MuiMenu, MenuProps as MuiMenuProps } from '@mui/material'
import { useThemeProps } from '@mui/material/styles'
import React, { forwardRef } from 'react'

import { usePositionOnResize } from '../../hooks/usePositionOnResize.js'

export type MenuProps = MuiMenuProps

/** MUI's `Menu`, placed again when its content changes size */
const Menu = forwardRef<HTMLDivElement, MenuProps>((inProps, ref) => {
  const { action, slotProps, ...props } = useThemeProps({
    props: inProps,
    name: 'MuiMenu'
  })
  const position = usePositionOnResize(action, slotProps?.paper)

  return (
    <MuiMenu
      ref={ref}
      action={position.action}
      slotProps={{ ...slotProps, paper: position.paperSlot }}
      {...props}
    />
  )
})

Menu.displayName = 'Menu'

export default Menu
