import { useEffect } from 'react'

export const ROOT_CLASS = 'TwakeWidget-root'

const isInside = (target: EventTarget | null, selector: string): boolean =>
  target instanceof Element && !!target.closest(selector)

/** Leaves move mode on Escape and on a press outside the widgets */
export const useLeaveMoving = (active: boolean, leave: () => void): void => {
  useEffect(() => {
    if (!active) return

    // Other widgets may be in move mode too, so they are not "outside".
    // Neither are modals: the closing menu, confirm dialogs...
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      if (!isInside(event.target, '.MuiModal-root')) leave()
    }
    const handlePointerDown = (event: Event): void => {
      const widgets = `.${ROOT_CLASS}, .MuiModal-root`
      if (!isInside(event.target, widgets)) leave()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return (): void => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [active, leave])
}
