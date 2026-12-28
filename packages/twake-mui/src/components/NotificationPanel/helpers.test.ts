import { afterAll, describe, expect, it } from 'vitest'

import { computeGroupKey } from './helpers.js'

const initialTimeZone = process.env.TZ
process.env.TZ = 'Europe/Paris'

const now = new Date(2026, 10, 18, 15, 0)

afterAll(() => {
  if (initialTimeZone === undefined) delete process.env.TZ
  else process.env.TZ = initialTimeZone
})

describe('grouping', () => {
  it('keeps six days in this week and sends the seventh to earlier', () => {
    expect(computeGroupKey(new Date(2026, 10, 12, 8, 0), now)).toBe('thisWeek')
    expect(computeGroupKey(new Date(2026, 10, 11, 23, 59), now)).toBe('earlier')
  })

  it('counts calendar days across the change to summer time', () => {
    const afterChange = new Date(2026, 2, 29, 12, 0)

    expect(computeGroupKey(new Date(2026, 2, 28, 12, 0), afterChange)).toBe(
      'thisWeek'
    )
    expect(computeGroupKey(new Date(2026, 2, 29, 0, 30), afterChange)).toBe(
      'today'
    )
  })
})
