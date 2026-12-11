import cx from 'classnames'
import React from 'react'

import { dialogDragHandleClassName } from './DraggablePaper.js'

export type DialogDragHandleProps = React.HTMLAttributes<HTMLDivElement>

/**
 * Area that moves a `draggable` Dialog, besides its title. For a dialog whose
 * title cannot be grabbed, such as an app shown in an iframe: the page never
 * gets the pointer events of an iframe.
 */
const DialogDragHandle = React.forwardRef<
  HTMLDivElement,
  DialogDragHandleProps
>(function DialogDragHandle({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cx(dialogDragHandleClassName, className)}
      {...props}
    />
  )
})

export default DialogDragHandle
