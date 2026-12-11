import { afterEach, describe, expect, it, vi } from 'vitest'

import { getInitials } from './helpers'

describe('getInitials', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('takes the first letter of the first and last names', () => {
    expect(getInitials('Alice Martin', 'alice@example.com')).toBe('AM')
    expect(getInitials('Alice B. Martin', 'alice@example.com')).toBe('AM')
  })

  it('keeps an accent with its letter, composed or decomposed', () => {
    expect(getInitials('E\u0301lise Dupont', 'elise@example.com')).toBe(
      '\u00c9D'
    )
    expect(getInitials('\u00c9lise Dupont', 'elise@example.com')).toBe(
      '\u00c9D'
    )
    expect(getInitials('Le\u0301', 'le@example.com')).toBe('L\u00c9')
  })

  it('keeps a flag or an emoji with its skin tone whole', () => {
    expect(getInitials('🇫🇷 France', 'fr@example.com')).toBe('🇫🇷F')
    expect(getInitials('👍🏽 Alice', 'alice@example.com')).toBe('👍🏽A')
    expect(getInitials('👨‍👩‍👧', 'family@example.com')).toBe('👨‍👩‍👧')
  })

  it('falls back on the address without a name, and has one letter for one', () => {
    expect(getInitials('', 'alice@example.com')).toBe('AL')
    expect(getInitials('', '')).toBe('')
    expect(getInitials('A', 'a@example.com')).toBe('A')
  })

  it('falls back on code points without Intl.Segmenter', async () => {
    vi.stubGlobal(
      'Intl',
      Object.create(Intl, { Segmenter: { value: undefined } })
    )
    vi.resetModules()
    const helpers = await import('./helpers')

    expect(helpers.getInitials('Alice Martin', 'alice@example.com')).toBe('AM')
    expect(helpers.getInitials('\u{1f600} Alice', 'alice@example.com')).toBe(
      '\u{1f600}A'
    )
  })
})
