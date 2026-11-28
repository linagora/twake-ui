import { Theme, UseMediaQueryOptions, useTheme } from '@mui/material'
import type muiUseMediaQuery from '@mui/material/useMediaQuery'
import { useSyncExternalStore } from 'react'

type MatchMedia = typeof window.matchMedia

interface SharedQuery {
  subscribe: (onChange: () => void) => () => void
  getSnapshot: () => boolean
}

// Per matchMedia function: the `matchMedia` option (an iframe's) has its
// own lists, and window's is keyed by its current function
const cache = new WeakMap<MatchMedia, Map<string, SharedQuery>>()

const noSubscription = (): (() => void) => () => undefined

const share = (
  query: string,
  list: MediaQueryList,
  queries: Map<string, SharedQuery>
): SharedQuery => {
  const listeners = new Set<() => void>()
  const notify = (): void => listeners.forEach(listener => listener())
  const shared: SharedQuery = {
    getSnapshot: () => list.matches,
    subscribe: onChange => {
      if (listeners.size === 0) {
        list.addEventListener('change', notify)
        queries.set(query, shared)
      }
      listeners.add(onChange)
      return () => {
        listeners.delete(onChange)
        if (listeners.size > 0) return
        list.removeEventListener('change', notify)
        if (queries.get(query) === shared) queries.delete(query)
      }
    }
  }
  return shared
}

const getSharedQuery = (
  query: string,
  matchMedia: MatchMedia | undefined
): SharedQuery | null => {
  const key =
    matchMedia ??
    (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? // eslint-disable-next-line @typescript-eslint/unbound-method -- a cache key, called on its window below
        window.matchMedia
      : null)
  if (key === null) return null
  let queries = cache.get(key)
  if (queries === undefined) {
    queries = new Map()
    cache.set(key, queries)
  }
  let shared = queries.get(query)
  if (shared === undefined) {
    shared = share(
      query,
      matchMedia === undefined ? window.matchMedia(query) : matchMedia(query),
      queries
    )
    // Kept from the render, before any subscribe: callers rendered in the same
    // pass must get the same list
    queries.set(query, shared)
  }
  return shared
}

interface SharedMediaQueryParams {
  query: string
  options?: UseMediaQueryOptions
  isEnabled?: boolean
}

/** `useMediaQuery` of MUI, nothing subscribed when not enabled */
export const useSharedMediaQuery = ({
  query,
  options = {},
  isEnabled = true
}: SharedMediaQueryParams): boolean => {
  const { components } = useTheme()
  const defaults = components?.MuiUseMediaQuery?.defaultProps
  const defaultMatches =
    options.defaultMatches ?? defaults?.defaultMatches ?? false
  const noSsr = options.noSsr ?? defaults?.noSsr ?? false
  const ssrMatchMedia = options.ssrMatchMedia ?? defaults?.ssrMatchMedia
  const matchMedia = options.matchMedia ?? defaults?.matchMedia
  const media = query.replace(/^@media( ?)/m, '')
  const shared = isEnabled ? getSharedQuery(media, matchMedia) : null
  const getDefaultMatches = (): boolean => defaultMatches
  const getServerSnapshot = (): boolean =>
    noSsr && shared !== null
      ? shared.getSnapshot()
      : ssrMatchMedia !== undefined
        ? ssrMatchMedia(media).matches
        : defaultMatches
  return useSyncExternalStore(
    shared?.subscribe ?? noSubscription,
    shared?.getSnapshot ?? getDefaultMatches,
    isEnabled ? getServerSnapshot : getDefaultMatches
  )
}

/**
 * MUI's `useMediaQuery`, with the same arguments, except that every caller
 * of the same query shares one `MediaQueryList` and one listener
 */
export const useMediaQuery = (<T = Theme>(
  queryInput: string | ((theme: T) => string),
  options?: UseMediaQueryOptions
): boolean => {
  const theme = useTheme<T>()
  const query =
    typeof queryInput === 'function' ? queryInput(theme) : queryInput
  return useSharedMediaQuery({ query, options })
}) satisfies typeof muiUseMediaQuery
