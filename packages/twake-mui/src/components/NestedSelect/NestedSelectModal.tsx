import { DialogContent, DialogTitle, List } from '@mui/material'
import cx from 'classnames'
import React, { createContext, useContext } from 'react'

import Dialog from '../Dialog/index.js'
import DialogNavButtons from '../Dialogs/DialogNavButtons.js'
import {
  DialogLayout,
  DialogLayoutProps,
  useDialogLayout
} from '../Dialogs/useDialogLayout.js'
import NestedSelect from './index.js'
import type { NestedSelectHeaderProps, NestedSelectProps } from './types.js'

export interface NestedSelectModalProps extends NestedSelectProps {
  onClose?: DialogLayoutProps['onClose']
  /** Moved by its title, see `Dialog` */
  draggable?: boolean
}

interface DialogLayoutContextValue extends DialogLayout {
  onClose?: DialogLayoutProps['onClose']
}

// NestedSelect renders the header and the content as components, so they read the layout here
const DialogLayoutContext = createContext<DialogLayoutContextValue | null>(null)

const useDialogLayoutContext = (): DialogLayoutContextValue => {
  const layout = useContext(DialogLayoutContext)
  if (!layout) throw new Error('Rendered outside NestedSelectModal')
  return layout
}

const NestedSelectDialogHeader = ({
  title,
  showBack,
  onClickBack
}: NestedSelectHeaderProps): React.ReactElement => {
  const { id, fullScreen, onClose, dialogTitleProps } = useDialogLayoutContext()

  return (
    <>
      <DialogNavButtons
        id={id}
        fullScreen={fullScreen}
        onClose={onClose}
        onBack={showBack ? onClickBack : undefined}
      />
      {title && (
        <DialogTitle
          {...dialogTitleProps}
          className={cx(dialogTitleProps.className, {
            dialogTitleWithBack: showBack
          })}
        >
          {title}
        </DialogTitle>
      )}
    </>
  )
}

const NestedSelectDialogContent = ({
  children
}: {
  children?: React.ReactNode
}): React.ReactElement => {
  const { dialogContentProps } = useDialogLayoutContext()

  return (
    <DialogContent {...dialogContentProps}>
      <List>{children}</List>
    </DialogContent>
  )
}

/** NestedSelect in a dialog, with a back button to the parent list */
const NestedSelectModal = ({
  onClose,
  draggable,
  ...props
}: NestedSelectModalProps): React.ReactElement => {
  const layout = useDialogLayout({
    open: true,
    onClose,
    draggable,
    disableGutters: true
  })

  return (
    <Dialog {...layout.dialogProps}>
      <DialogLayoutContext.Provider value={{ ...layout, onClose }}>
        <NestedSelect
          HeaderComponent={NestedSelectDialogHeader}
          ContentComponent={NestedSelectDialogContent}
          {...props}
        />
      </DialogLayoutContext.Provider>
    </Dialog>
  )
}

export default NestedSelectModal
