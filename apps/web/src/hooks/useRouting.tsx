import type { ComponentChildren, VNode } from 'preact'
import { createContext, toChildArray } from 'preact'
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'preact/hooks'

type RouteChildren<TRoute> = ComponentChildren | ((route: TRoute) => ComponentChildren)

type NormalizePath<Path extends string> = Path extends `/${infer Rest}` ? Rest : Path

type RouteSegments = readonly string[]

type SplitPath<Path extends string> =
  NormalizePath<Path> extends `${infer Segment}/${infer Rest}`
    ? [Segment, ...SplitPath<Rest>]
    : NormalizePath<Path> extends ''
      ? []
      : [NormalizePath<Path>]

type RouteParamsForPath<Route extends RouteSegments, Tokens extends RouteSegments> = Tokens extends readonly [
  infer Token extends string,
  ...infer RestTokens extends string[],
]
  ? Route extends readonly [infer Segment extends string, ...infer RestRoute extends RouteSegments]
    ? Token extends `:${infer Param}`
      ? { [K in Param]: Segment } & RouteParamsForPath<RestRoute, RestTokens>
      : Segment extends Token
        ? RouteParamsForPath<RestRoute, RestTokens>
        : never
    : never
  : Route extends readonly []
    ? Record<never, never>
    : never

export interface BaseRouteProps<TRoute> {
  children: RouteChildren<TRoute>
}

export interface PathRouteProps<TRoute extends RouteSegments, Path extends string>
  extends BaseRouteProps<TRoute extends TRoute ? RouteParamsForPath<TRoute, SplitPath<Path>> : never> {
  path: Path
}

export interface RouterProps<TRoute> {
  route: TRoute
  children: ComponentChildren
}

export interface RoutingContextValue<TRoute extends RouteSegments> {
  route: TRoute
  navigateTo: (route: TRoute, options?: { replace?: boolean; fragment?: string }) => void
  fragment: string
  toHref: (route: TRoute) => string
  queryParams: URLSearchParams
  setQueryParams: (
    updater: URLSearchParams | ((current: URLSearchParams) => URLSearchParams),
    options?: { replace?: boolean },
  ) => void
}

export type RoutingMode = 'hash' | 'path'

export interface RoutingConfig<TRoute extends RouteSegments> {
  parse: (segments: readonly string[]) => TRoute
  mode?: RoutingMode
}

const isVNode = <T,>(node: ComponentChildren): node is VNode<T> =>
  typeof node === 'object' && node != null && 'props' in node

const renderRouteChildren = <TRoute,>(route: TRoute, children: RouteChildren<TRoute>) => {
  return typeof children === 'function' ? (children as (currentRoute: TRoute) => ComponentChildren)(route) : children
}

const normalizePath = (path: string) => path.replace(/^#?\/?/, '').replace(/\/+$/, '')

const normalizeQuery = (query: string) => (query !== '' && query !== '?' ? `?${query.replace(/^\?/, '')}` : '')

function matchPath(routePath: string, pathPattern: string): Record<string, string> | null {
  const routeSegments = normalizePath(routePath).split('/').filter(Boolean)
  const patternSegments = normalizePath(pathPattern).split('/').filter(Boolean)
  if (routeSegments.length !== patternSegments.length) return null

  const params: Record<string, string> = {}
  for (let index = 0; index < patternSegments.length; index += 1) {
    const patternSegment = patternSegments[index]
    const routeSegment = routeSegments[index]
    if (patternSegment == null || routeSegment == null) return null

    if (patternSegment.startsWith(':')) {
      params[patternSegment.slice(1)] = routeSegment
      continue
    }

    if (patternSegment !== routeSegment) return null
  }

  return params
}

function splitPathAndQuery(path: string): { path: string; query: string } {
  const queryStart = path.indexOf('?')
  if (queryStart === -1) return { path, query: '' }
  return {
    path: path.slice(0, queryStart),
    query: path.slice(queryStart),
  }
}

// A hash route carries its own fragment after a second '#', so the router drops everything from there before matching.
function splitHashRoute(hash: string): { path: string; query: string; fragment: string } {
  const [route = '', ...rest] = hash.replace(/^#/, '').split('#')
  return { ...splitPathAndQuery(route), fragment: rest.join('#') }
}

function readLocation(mode: RoutingMode): { path: string; query: string; fragment: string } {
  const { pathname, search, hash } = window.location
  if (mode === 'hash') return splitHashRoute(hash)
  if (pathname.split('/').filter(Boolean).length === 0 && hash.startsWith('#/')) return splitHashRoute(hash)
  return { path: pathname, query: search, fragment: hash.replace(/^#/, '') }
}

function readSegments(mode: RoutingMode): readonly string[] {
  return readLocation(mode)
    .path.split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment)
      } catch {
        return segment
      }
    })
}

function readQuery(mode: RoutingMode): string {
  return readLocation(mode).query
}

function readFragment(mode: RoutingMode): string {
  return readLocation(mode).fragment
}

const withFragment = (fragment: string) => (fragment === '' ? '' : `#${fragment}`)

function toHref(route: RouteSegments, mode: RoutingMode): string {
  const segments = route.map(encodeURIComponent)
  if (mode === 'hash') return ['#'].concat(segments).join('/')
  return `/${segments.join('/')}${segments.length > 0 ? '/' : ''}`
}

export function createRouting<TRoute extends RouteSegments>({ mode = 'hash', parse }: RoutingConfig<TRoute>) {
  const RoutingContext = createContext<RoutingContextValue<TRoute> | undefined>(undefined)

  function Route<const TPath extends string>(_props: PathRouteProps<TRoute, TPath>): null
  function Route(_props: BaseRouteProps<TRoute>): null
  function Route(_props: BaseRouteProps<TRoute> | PathRouteProps<TRoute, string>) {
    return null
  }

  function Router({ route, children }: RouterProps<TRoute>) {
    const routePath = route.filter((segment): segment is string => segment != null).join('/')
    for (const candidate of toChildArray(children)) {
      if (!isVNode<BaseRouteProps<TRoute>>(candidate) || candidate.type !== Route) continue
      const routeProps = candidate.props as BaseRouteProps<TRoute> & { path?: string }

      if (routeProps.path != null) {
        const params = matchPath(routePath, routeProps.path)
        if (params == null) continue
        return <>{renderRouteChildren(params, routeProps.children as RouteChildren<typeof params>)}</>
      }

      return <>{renderRouteChildren(route, routeProps.children)}</>
    }
  }

  const RoutingProvider = ({ children }: { children: ComponentChildren }) => {
    const [route, setRoute] = useState<TRoute>(() => parse(readSegments(mode)))
    const [query, setQuery] = useState(() => normalizeQuery(readQuery(mode)))
    const [fragment, setFragment] = useState(() => readFragment(mode))
    const previousRouteHref = useRef<string | null>(null)

    useEffect(() => {
      const syncRouteFromLocation = () => {
        const routeFromLocation = parse(readSegments(mode))
        const queryFromLocation = normalizeQuery(readQuery(mode))
        const fragmentFromLocation = readFragment(mode)
        const nextHref = `${toHref(routeFromLocation, mode)}${queryFromLocation}${withFragment(fragmentFromLocation)}`
        const currentHref =
          mode === 'hash'
            ? window.location.hash
            : `${window.location.pathname}${window.location.search}${window.location.hash}`

        if (currentHref !== nextHref) window.history.replaceState({}, '', nextHref)
        setRoute(routeFromLocation)
        setQuery(queryFromLocation)
        setFragment(fragmentFromLocation)
      }

      syncRouteFromLocation()

      const controller = new AbortController()

      if (mode === 'hash') window.addEventListener('hashchange', syncRouteFromLocation, { signal: controller.signal })
      window.addEventListener('popstate', syncRouteFromLocation, { signal: controller.signal })

      return () => controller.abort()
    }, [])

    useEffect(() => {
      const routeHref = toHref(route, mode)
      // A fragment names the row the page scrolls to itself; resetting to the top here would undo that.
      if (previousRouteHref.current != null && previousRouteHref.current !== routeHref && fragment === '')
        window.scrollTo(0, 0)
      previousRouteHref.current = routeHref
    }, [route, fragment])

    const navigateTo = useCallback((nextRoute: TRoute, options?: { replace?: boolean; fragment?: string }) => {
      const nextFragment = options?.fragment ?? ''
      const nextHref = `${toHref(nextRoute, mode)}${withFragment(nextFragment)}`
      if (options?.replace) window.history.replaceState({}, '', nextHref)
      else window.history.pushState({}, '', nextHref)
      setRoute(nextRoute)
      setQuery('')
      setFragment(nextFragment)
    }, [])

    const queryParams = useMemo(() => new URLSearchParams(query.replace(/^\?/, '')), [query])

    const setQueryParams = useCallback(
      (updater: URLSearchParams | ((current: URLSearchParams) => URLSearchParams), options?: { replace?: boolean }) => {
        const nextInput = typeof updater === 'function' ? updater(queryParams) : updater
        const nextQuery = normalizeQuery(nextInput.toString())
        const nextHref = `${toHref(route, mode)}${nextQuery}${withFragment(fragment)}`
        const currentHref =
          mode === 'hash'
            ? window.location.hash
            : `${window.location.pathname}${window.location.search}${window.location.hash}`

        if (currentHref === nextHref) return

        if (options?.replace === false) window.history.pushState({}, '', nextHref)
        else window.history.replaceState({}, '', nextHref)
        setQuery(nextQuery)
      },
      [queryParams, route, fragment],
    )

    const value = useMemo<RoutingContextValue<TRoute>>(
      () => ({
        route,
        navigateTo,
        fragment,
        toHref: (route: TRoute) => toHref(route, mode),
        queryParams,
        setQueryParams,
      }),
      [route, navigateTo, fragment, queryParams, setQueryParams],
    )

    return <RoutingContext.Provider value={value}>{children}</RoutingContext.Provider>
  }

  const useRouting = () => {
    const ctx = useContext(RoutingContext)
    if (!ctx) throw new Error('useRouting must be used within a RoutingProvider')
    return ctx
  }

  return { Route, Router, RoutingProvider, useRouting }
}
