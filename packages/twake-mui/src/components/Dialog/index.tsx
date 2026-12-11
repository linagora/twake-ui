import {
  Dialog as MuiDialog,
  DialogProps as MuiDialogProps
} from '@mui/material'
import cx from 'classnames'
import React from 'react'

import { useBreakpoints } from '../../hooks/useBreakpoints.js'
import DraggablePaper, { DialogDragContext } from './DraggablePaper.js'

export type DialogSize = 'small' | 'medium' | 'large' | 'full'

export interface DialogProps extends Omit<MuiDialogProps, 'draggable'> {
  /** Paper width. Every size but `small` goes full screen on mobile */
  size?: DialogSize
  /**
   * Moved by its title or by a `DialogDragHandle`, inside the window. On
   * desktop only, and not in full screen.
   */
  draggable?: boolean
}

const Dialog: React.FC<DialogProps> = ({
  size = 'medium',
  fullScreen,
  draggable = false,
  classes,
  ...props
}) => {
  const { isMobile } = useBreakpoints()
  const isFullScreen = fullScreen ?? (size !== 'small' && isMobile)

  return (
    <DialogDragContext.Provider value={draggable && !isFullScreen && !isMobile}>
      <MuiDialog
        fullScreen={isFullScreen}
        classes={{ ...classes, paper: cx(size, classes?.paper) }}
        PaperComponent={DraggablePaper}
        {...props}
      />
    </DialogDragContext.Provider>
  )
}

export default Dialog
