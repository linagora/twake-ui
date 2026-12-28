import { describe, expect, it } from 'vitest'

import { defaultGrid, getResizedSize, getWidth } from './resize.js'

// From 2 columns and 250px
const drag = (
  deltaX: number,
  deltaY: number
): ReturnType<typeof getResizedSize> =>
  getResizedSize({
    width: 513,
    height: 250,
    deltaX,
    deltaY,
    grid: defaultGrid,
    minSpan: 1,
    // Narrower, so taller
    getMinHeight: span => (span === 1 ? 300 : 200),
    maxHeight: 1100
  })

describe('widget resize', () => {
  it('counts the gaps between the columns', () => {
    expect(getWidth(1, defaultGrid)).toBe(247)
    expect(getWidth(2, defaultGrid)).toBe(513)
  })

  it('snaps to the closest column and row', () => {
    expect(drag(130, 11)).toEqual({ span: 2, height: 250 })
    expect(drag(140, 13)).toEqual({ span: 3, height: 274 })
  })

  it('leaves the height alone when dragged sideways', () => {
    expect(drag(266, 0)).toEqual({ span: 3, height: 250 })
  })

  it('is as tall as the content once it wraps', () => {
    expect(drag(-266, 0)).toEqual({ span: 1, height: 300 })
  })

  it('stays between the smallest and the largest size', () => {
    expect(drag(-9999, -9999)).toEqual({ span: 1, height: 300 })
    expect(drag(0, -9999)).toEqual({ span: 2, height: 200 })
    expect(drag(9999, 9999)).toEqual({ span: 4, height: 1100 })
  })
})
