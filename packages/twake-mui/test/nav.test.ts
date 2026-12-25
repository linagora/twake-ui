import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Nav, NavProps } from '../src/components/Nav'

const tagsOf = (props: NavProps): { nav?: string; list?: string } => {
  const html = renderToStaticMarkup(createElement(Nav, props))
  return {
    nav: html.match(/<nav[^>]*>/)?.[0],
    list: html.match(/<ul[^>]*>/)?.[0]
  }
}

describe('Nav', () => {
  it.each(['aria-label', 'aria-labelledby'])(
    'names the navigation, not its list, with %s',
    name => {
      const { nav, list } = tagsOf({ [name]: 'sections' })
      expect(nav).toBe(`<nav ${name}="sections">`)
      expect(list).not.toContain(name)
    }
  )

  it('gives the other props to the list', () => {
    const { nav, list } = tagsOf({ id: 'sections' })
    expect(nav).toBe('<nav>')
    expect(list).toContain('id="sections"')
  })
})
