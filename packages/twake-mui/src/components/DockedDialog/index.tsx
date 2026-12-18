import { Box, PaperProps, Portal, SxProps, Theme } from '@mui/material'
import React, { useCallback, useLayoutEffect, useRef } from 'react'

import { useBreakpoints } from '../../hooks/useBreakpoints.js'
import DraggablePaper, {
  DialogDragContext,
  toSxArray
} from '../Dialog/DraggablePaper.js'
import { dialogMaxWidths } from '../Dialog/sizes.js'
import { OverlayPortal } from '../SpaceOverlay/SpaceOverlay.js'

export type DockedDialogSize = 'small' | 'medium' | 'large'

export interface DockedDialogProps extends Omit<PaperProps, 'draggable'> {
  open: boolean
  /** Paper width, as the sizes of `Dialog` */
  size?: DockedDialogSize
  /** Fills the window. By default on mobile */
  fullScreen?: boolean
  /**
   * Moved by its title or by a `DialogDragHandle`, inside the window. On
   * desktop only, and not in full screen.
   */
  draggable?: boolean
}

// The dock covers the window but lets every click through to the page under
// it: only its paper takes them. Under the modals of the app, which cover it.
const dockSx = {
  position: 'fixed',
  inset: 0,
  zIndex: (theme: Theme): number => theme.zIndex.drawer,
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'flex-end',
  pointerEvents: 'none'
} satisfies SxProps<Theme>

const paperSx = (
  size: DockedDialogSize,
  isFullScreen: boolean
): Exclude<SxProps<Theme>, readonly unknown[]> => ({
  pointerEvents: 'auto',
  // Where its absolute children, such as a close button, are placed
  position: 'relative',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  ...(isFullScreen
    ? { height: '100%', borderRadius: 0 }
    : {
        maxWidth: dialogMaxWidths[size],
        maxHeight: 'calc(100% - 32px)',
        margin: 2
      })
})

/**
 * Dialog docked at the bottom right of the window that leaves the page usable:
 * no backdrop, no focus trap, no Escape. It shows until its owner closes it,
 * from a button of its own. The modals of the app open over it. In TwakeSpace,
 * it renders on the overlay and takes only its own box.
 */
const DockedDialog = React.forwardRef<HTMLDivElement, DockedDialogProps>(
  (
    {
      open,
      size = 'medium',
      fullScreen,
      draggable = false,
      sx,
      elevation = 24,
      ...props
    },
    ref
  ) => {
    const { isMobile } = useBreakpoints()
    const isFullScreen = fullScreen ?? isMobile
    const opener = useRef<Element | null>(null)
    const dock = useRef<HTMLDivElement | null>(null)

    // Runs before the portal mounts the dock, while the opener still has the
    // focus
    useLayoutEffect(() => {
      if (open) opener.current = document.activeElement
    }, [open])

    // The dock mounts when the dialog opens: the focus goes into its paper,
    // unless a child took it first (`autoFocus`). It unmounts when it closes:
    // the focus goes back to the opener, if it was in the dialog. A stable ref,
    // unlike the ref of the owner, which may change on each of its renders.
    const handleDockRef = useCallback((node: HTMLDivElement | null): void => {
      const previous = dock.current
      dock.current = node
      if (node !== null) {
        // No `instanceof HTMLElement`: on the overlay, the paper belongs to
        // the window of the overlay's frame
        const paper = node.firstElementChild as HTMLElement | null
        if (
          paper !== null &&
          !paper.contains(node.ownerDocument.activeElement)
        ) {
          paper.focus()
        }
      } else if (
        previous?.contains(previous.ownerDocument.activeElement) &&
        opener.current instanceof HTMLElement
      ) {
        opener.current.focus()
      }
    }, [])

    if (!open) return null

    return (
      // In the body, out of the transforms and stacking contexts of the page,
      // then on the overlay of TwakeSpace when there is one
      <Portal>
        <OverlayPortal>
          <Box ref={handleDockRef} className="DockedDialog-root" sx={dockSx}>
            <DialogDragContext.Provider
              value={draggable && !isFullScreen && !isMobile}
            >
              <DraggablePaper
                ref={ref}
                tabIndex={-1}
                role="dialog"
                aria-modal={false}
                elevation={isFullScreen ? 0 : elevation}
                sx={[paperSx(size, isFullScreen), ...toSxArray(sx)]}
                {...props}
              />
            </DialogDragContext.Provider>
          </Box>
        </OverlayPortal>
      </Portal>
    )
  }
)

DockedDialog.displayName = 'DockedDialog'

export default DockedDialog
