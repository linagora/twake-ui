import type { MenuProps, PopoverActions } from '@mui/material'
import { useForkRef } from '@mui/material/utils'
import React, { useCallback, useLayoutEffect, useRef } from 'react'

type PaperSlot = NonNullable<MenuProps['slotProps']>['paper']
type PaperSlotProps = Exclude<PaperSlot, (...args: never[]) => unknown>

const attachRef = (
  ref: React.Ref<HTMLElement> | undefined,
  element: HTMLElement
): (() => void) | null => {
  if (typeof ref === 'function') {
    const cleanup = ref(element)
    if (typeof cleanup === 'function') return cleanup
    return (): void => {
      ref(null)
    }
  }
  if (ref === null || ref === undefined) return null
  const object = ref as { current: HTMLElement | null }
  object.current = element
  return (): void => {
    object.current = null
  }
}

/**
 * Places a popover again whenever its paper changes size: MUI places it when
 * it opens or renders, so content that grows afterwards without a render (a
 * page translated by the browser) would push it past the edge of the screen
 */
export const usePositionOnResize = (
  action: React.Ref<PopoverActions> | undefined,
  paperSlot: PaperSlot
): {
  action: React.Ref<PopoverActions>
  paperSlot: PaperSlot
} => {
  const actionsRef = useRef<PopoverActions | null>(null)
  const observerRef = useRef<ResizeObserver | null>(null)
  const paperRef = useRef<HTMLElement | null>(null)
  const paperRefOfCaller = useRef<React.Ref<HTMLElement> | undefined>(undefined)
  const attachedRefOfCaller = useRef<React.Ref<HTMLElement> | undefined>(
    undefined
  )
  const detachRefOfCaller = useRef<(() => void) | null>(null)
  const frameRef = useRef(0)
  const handleAction = useForkRef(actionsRef, action)

  // Stable, so that a render neither drops nor restarts the observer; React
  // calls it with null on unmount, which disconnects the observer. The paper
  // is placed a frame later: placing it inside the observer callback raises
  // "ResizeObserver loop completed with undelivered notifications" when that
  // resizes it
  const handlePaper = useCallback((paper: HTMLElement | null): void => {
    detachRefOfCaller.current?.()
    detachRefOfCaller.current = null
    observerRef.current?.disconnect()
    observerRef.current = null
    cancelAnimationFrame(frameRef.current)
    paperRef.current = paper
    if (paper === null) return
    attachedRefOfCaller.current = paperRefOfCaller.current
    detachRefOfCaller.current = attachRef(attachedRefOfCaller.current, paper)
    if (typeof ResizeObserver === 'undefined') return
    observerRef.current = new ResizeObserver(() => {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = requestAnimationFrame(() => {
        actionsRef.current?.updatePosition()
      })
    })
    observerRef.current.observe(paper, { box: 'border-box' })
  }, [])

  // After the commit, when the DOM is up to date as it is for a ref of React
  useLayoutEffect(() => {
    const ref = paperRefOfCaller.current
    if (ref === attachedRefOfCaller.current || paperRef.current === null) return
    detachRefOfCaller.current?.()
    attachedRefOfCaller.current = ref
    detachRefOfCaller.current = attachRef(ref, paperRef.current)
  })

  const withObserver = (slot: PaperSlotProps): PaperSlotProps => {
    // The paper is an element: the slot types its ref for any paper component
    paperRefOfCaller.current = slot?.ref as React.Ref<HTMLElement> | undefined
    return { ...slot, ref: handlePaper }
  }

  return {
    action: handleAction,
    paperSlot:
      typeof paperSlot === 'function'
        ? (ownerState): PaperSlotProps => withObserver(paperSlot(ownerState))
        : withObserver(paperSlot)
  }
}
