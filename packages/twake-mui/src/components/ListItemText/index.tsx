import {
  ListItemText as MuiListItemText,
  ListItemTextProps as MuiListItemTextProps
} from '@mui/material'
import React, { forwardRef, useLayoutEffect, useRef } from 'react'

export interface ListItemTextProps extends Omit<MuiListItemTextProps, 'ref'> {
  ellipsis?: boolean
}

const showTitleIfCut = (text: HTMLElement): void => {
  if (
    text.scrollWidth > text.clientWidth ||
    text.scrollHeight > text.clientHeight
  ) {
    text.title = text.textContent ?? ''
  } else {
    text.removeAttribute('title')
  }
}

const ListItemText = forwardRef<HTMLDivElement, ListItemTextProps>(
  ({ ellipsis = true, slotProps, ...props }, ref) => {
    const primarySlot = slotProps?.primary
    const secondarySlot = slotProps?.secondary
    const hoveredTextRef = useRef<HTMLElement | null>(null)

    // A render can change the text or its width under the pointer, where
    // mouseenter does not fire again
    useLayoutEffect(() => {
      if (hoveredTextRef.current !== null) {
        showTitleIfCut(hoveredTextRef.current)
      }
    })

    const handleTextMouseEnter = (
      event: React.MouseEvent<HTMLElement>
    ): void => {
      hoveredTextRef.current = event.currentTarget
      showTitleIfCut(event.currentTarget)
    }

    const handleTextMouseLeave = (
      event: React.MouseEvent<HTMLElement>
    ): void => {
      hoveredTextRef.current = null
      event.currentTarget.removeAttribute('title')
    }

    const titleOnHover = {
      onMouseEnter: handleTextMouseEnter,
      onMouseLeave: handleTextMouseLeave
    }

    return (
      <MuiListItemText
        ref={ref}
        {...props}
        // A primary or secondary slot replaces these defaults, ellipsis included
        slotProps={{
          ...slotProps,
          primary:
            typeof primarySlot === 'function'
              ? primarySlot
              : {
                  // Keeps a caption primary out of the theme's grey caption rule
                  color: 'inherit',
                  ...(primarySlot?.title === undefined && titleOnHover),
                  ...(primarySlot ?? { noWrap: ellipsis })
                },
          secondary:
            typeof secondarySlot === 'function'
              ? secondarySlot
              : {
                  ...(secondarySlot?.title === undefined && titleOnHover),
                  ...(secondarySlot ?? { variant: 'caption', noWrap: ellipsis })
                }
        }}
      />
    )
  }
)

ListItemText.displayName = 'ListItemText'

export default ListItemText
