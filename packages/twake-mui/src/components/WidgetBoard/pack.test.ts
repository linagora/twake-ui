import { describe, expect, it } from 'vitest'

import { moveTo, pack } from './pack.js'

const grid = { columnWidth: 100, gap: 10, rowHeight: 10 }
const small = { width: 100, height: 50 }
const wide = { width: 210, height: 50 }
const tall = { width: 100, height: 200 }

const getSpots = (...args: Parameters<typeof pack>): number[][] =>
  pack(...args).places.map(({ x, y }) => [x, y])

describe('pack', () => {
  it('fills the rows from the left', () => {
    expect(getSpots([small, wide, small], 3, grid)).toEqual([
      [0, 0],
      [110, 0],
      [0, 60]
    ])
  })

  it('fills the holes beside a taller widget', () => {
    const boxes = [tall, small, small, small]

    expect(getSpots(boxes, 2, grid)).toEqual([
      [0, 0],
      [110, 0],
      [110, 60],
      [110, 120]
    ])
    expect(pack(boxes, 2, grid).height).toBe(200)
  })

  it('places a widget larger than the board on its own row', () => {
    expect(getSpots([small, wide], 1, grid)).toEqual([
      [0, 0],
      [0, 60]
    ])
  })

  it('is empty without widgets', () => {
    expect(pack([], 4, grid)).toEqual({ places: [], height: 0 })
  })
})

describe('moveTo', () => {
  const order = ['a', 'b', 'c', 'd']

  it('takes the place of another widget, in both directions', () => {
    expect(moveTo(order, 'a', 'c')).toEqual(['b', 'c', 'a', 'd'])
    expect(moveTo(order, 'd', 'b')).toEqual(['a', 'd', 'b', 'c'])
  })

  it('goes last without a target', () => {
    expect(moveTo(order, 'b')).toEqual(['a', 'c', 'd', 'b'])
  })
})
