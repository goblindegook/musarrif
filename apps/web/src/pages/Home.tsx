import { styled } from 'goober'
import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import * as v from 'valibot'
import { localizedRootShape, localizedSortOrder } from '../../../../src/localization'
import type { Reading } from '../../../../src/paradigms/analyser'
import { analyzeRoot, type RootShape } from '../../../../src/paradigms/roots'
import {
  type DisplayVerb,
  FORMS,
  frequencyRank,
  KWN_SISTERS_IDS,
  QUADRILITERAL_FORMS,
  verbs,
  ZNN_SISTERS_IDS,
} from '../../../../src/paradigms/verbs'
import { toRoman } from '../../../../src/primitives/numbers'
import { DisclosureChevron } from '../atoms/DisclosureChevron'
import { IconButton } from '../atoms/IconButton'
import { SelectableButton } from '../atoms/SelectableButton'
import { Subheading } from '../atoms/Subheading'
import { Text } from '../atoms/Text'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFavourites } from '../hooks/useFavourites'
import { type Translate, useI18n } from '../hooks/useI18n'
import { useRecent } from '../hooks/useRecent'
import { ArrowIcon } from '../icons/ArrowIcon'
import { ModeToggle } from '../molecules/ModeToggle'
import { Panel } from '../molecules/Panel'
import { Search } from '../molecules/SearchBox'
import { VerbIndexRow } from '../molecules/VerbIndexRow'
import { VerbPill } from '../molecules/VerbPill'
import { ConjugateBox } from '../organisms/ConjugateBox'
import { useRouting, verbTarget } from '../routes'

const VERBS_PER_PAGE = 30

const allVerbs = verbs.toSorted((a, b) => a.lemma.localeCompare(b.lemma, 'ar'))

const allVerbsByFrequency = allVerbs.toSorted((a, b) => frequencyRank(a) - frequencyRank(b))

const SORT_ORDERS = ['frequency', 'alphabetical'] as const

type SortOrder = (typeof SORT_ORDERS)[number]

const ROOT_TYPE_FILTERS: readonly RootShape[] = [
  'sound',
  'doubled',
  'assimilated',
  'hollow',
  'defective',
  'hamzated',
  'biliteral',
]

type GroupFilter = 'favourites' | 'kana' | 'zanna'

function formFilterLabel(option: string): string {
  return option.endsWith('q') ? `${toRoman(Number(option.slice(0, -1)))}q` : toRoman(Number(option))
}

function matchesFormFilter(verb: DisplayVerb, option: string): boolean {
  const quad = option.endsWith('q')
  return verb.root.length === (quad ? 4 : 3) && verb.form === Number(quad ? option.slice(0, -1) : option)
}

const Query = v.object({
  filters: v.object({
    form: v.fallback(
      v.nullable(v.picklist([...FORMS.map(String), ...QUADRILITERAL_FORMS.map((form) => `${form}q`)] as const)),
      null,
    ),
    root: v.fallback(v.array(v.picklist(ROOT_TYPE_FILTERS)), []),
    group: v.fallback(v.nullable(v.picklist(['favourites', 'kana', 'zanna'])), null),
  }),
  sort: v.fallback(v.picklist(SORT_ORDERS), 'frequency'),
  page: v.fallback(v.pipe(v.string(), v.toNumber(), v.toMinValue(1)), 1),
})

type Query = v.InferOutput<typeof Query>

function parseQuery(params: URLSearchParams): Query {
  return v.parse(Query, {
    filters: {
      form: params.get('form'),
      root: params.getAll('root'),
      group: params.get('group'),
    },
    sort: params.get('sort'),
    page: params.get('page'),
  })
}

function setQuery(query: Query): URLSearchParams {
  const next = new URLSearchParams()
  if (query.filters.form) next.set('form', query.filters.form)
  for (const rootType of query.filters.root) next.append('root', rootType)
  if (query.filters.group) next.set('group', query.filters.group)
  if (query.sort === 'alphabetical') next.set('sort', query.sort)
  if (query.page > 1) next.set('page', String(query.page))
  return next
}

const OTHER_FILTERS = [
  { key: 'favourites', label: (t: Translate) => t('verbsList.filter.favourites.label') },
  { key: 'kana', label: (t: Translate) => t('verbsList.filter.kanaSisters.label') },
  { key: 'zanna', label: (t: Translate) => t('verbsList.filter.zannaSisters.label') },
] as const

function withFormFilter(query: Query, option: string): Query {
  return { ...query, filters: { ...query.filters, form: query.filters.form === option ? null : option }, page: 1 }
}

function withSort(query: Query, sort: SortOrder): Query {
  return { ...query, sort, page: 1 }
}

function withGroupFilter(query: Query, option: GroupFilter): Query {
  return { ...query, filters: { ...query.filters, group: query.filters.group === option ? null : option }, page: 1 }
}

function withRootShape(query: Query, option: RootShape): Query {
  let root = query.filters.root
  const exists = root.includes(option)
  if (exists) root = root.filter((f) => f !== option)
  if (!exists && option === 'sound') root = ['sound']
  if (!exists && option !== 'sound') root = [...root.filter((entry) => entry !== 'sound'), option]
  return { ...query, filters: { ...query.filters, root }, page: 1 }
}

function matchesVerbFilters(
  verb: DisplayVerb,
  filters: Query['filters'],
  favouriteVerbIds: ReadonlySet<string>,
): boolean {
  const { form, root, group } = filters
  if (form != null && !matchesFormFilter(verb, form)) return false
  if (group === 'favourites' && !favouriteVerbIds.has(verb.id)) return false
  if (group === 'kana' && !KWN_SISTERS_IDS.has(verb.id)) return false
  if (group === 'zanna' && !ZNN_SISTERS_IDS.has(verb.id)) return false
  if (root.length === 0) return true
  const { type } = analyzeRoot(verb.rootTokens)
  return root.every((shape) => type.includes(shape))
}

function filterVerbs({ filters, sort }: Query, favouriteVerbIds: ReadonlySet<string>): DisplayVerb[] {
  const ordered = sort === 'frequency' ? allVerbsByFrequency : allVerbs
  if (filters.form == null && filters.root.length === 0 && filters.group == null) return ordered
  return ordered.filter((verb) => matchesVerbFilters(verb, filters, favouriteVerbIds))
}

export function Home() {
  const { t, lang, dir } = useI18n()
  const { navigateTo, queryParams, route, setQueryParams } = useRouting()
  const { favourites } = useFavourites()
  const { recents } = useRecent()
  const [searchTab, setSearchTab] = useState<'search' | 'build'>('search')

  useDocumentTitle(`${t('title')} · ${t('eyebrow')}`)

  const query = useMemo(() => parseQuery(queryParams), [queryParams])
  const activeFilterCount =
    Number(query.filters.form != null) + query.filters.root.length + Number(query.filters.group != null)

  const [moreFiltersOpen, setMoreFiltersOpen] = useState(activeFilterCount > 0)

  const favouriteVerbIds = useMemo(() => new Set(favourites.map((verb) => verb.id)), [favourites])
  const visibleVerbs = useMemo(() => filterVerbs(query, favouriteVerbIds), [favouriteVerbIds, query])

  const handleSelect = useCallback(
    (verb: DisplayVerb, reading?: Reading) => {
      const { route, fragment } = verbTarget(verb, reading)
      navigateTo(route, { fragment })
    },
    [navigateTo],
  )

  const isFilterDisabled = useCallback(
    (isActive: boolean, query: Query) =>
      !isActive && !allVerbs.some((verb) => matchesVerbFilters(verb, query.filters, favouriteVerbIds)),
    [favouriteVerbIds],
  )

  const pageCount = Math.max(1, Math.ceil(visibleVerbs.length / VERBS_PER_PAGE))
  const currentPage = Math.min(query.page, pageCount)

  useEffect(() => {
    if (route[0] !== 'verbs' || route[1] != null) return
    if (query.page === currentPage) return
    setQueryParams(setQuery(query))
  }, [currentPage, query, route, setQueryParams])

  const paginatedVerbs = useMemo(() => {
    const start = (currentPage - 1) * VERBS_PER_PAGE
    return visibleVerbs.slice(start, start + VERBS_PER_PAGE)
  }, [currentPage, visibleVerbs])

  const applyFormFilter = useCallback(
    (option: string) => setQueryParams((current) => setQuery(withFormFilter(parseQuery(current), option))),
    [setQueryParams],
  )

  const applyRootShape = useCallback(
    (option: RootShape) => setQueryParams((current) => setQuery(withRootShape(parseQuery(current), option))),
    [setQueryParams],
  )

  const applySort = useCallback(
    (sort: SortOrder) => setQueryParams((current) => setQuery(withSort(parseQuery(current), sort))),
    [setQueryParams],
  )

  const applyGroupFilter = useCallback(
    (option: GroupFilter) => setQueryParams((current) => setQuery(withGroupFilter(parseQuery(current), option))),
    [setQueryParams],
  )

  return (
    <Main id="main-content" tabIndex={-1}>
      <Stack area="search">
        <Panel prerender="omit">
          <span data-tour-step="2">
            <ModeToggle
              activeMode={searchTab === 'build' ? 1 : 0}
              labels={[t('tabs.search'), t('tabs.build')]}
              size="large"
              onClick={(index) => setSearchTab(index === 0 ? 'search' : 'build')}
            />
          </span>

          {searchTab === 'search' && <Search id="verb-search-input" onSelect={handleSelect} />}

          {searchTab === 'build' && <ConjugateBox onSelect={handleSelect} />}
        </Panel>

        {recents.length > 0 && (
          <Panel title={t('recentlyViewed')} dir={dir} lang={lang} collapsible>
            <InlineVerbList>
              {recents.map((verb) => (
                <VerbPill key={verb.id} verb={verb} />
              ))}
            </InlineVerbList>
          </Panel>
        )}

        <Panel title={t('favourites')} dir={dir} lang={lang} collapsible defaultCollapsed>
          {favourites.length > 0 ? (
            <InlineVerbList>
              {favourites.map((verb) => (
                <VerbPill key={verb.id} verb={verb} />
              ))}
            </InlineVerbList>
          ) : (
            <Text dir={dir} lang={lang}>
              {t('favourites.empty')}
            </Text>
          )}
        </Panel>
      </Stack>

      <Stack area="verbList">
        {/* FIXME: data-tour-step should be on Panel, not on div */}
        <div data-tour-step="1">
          <Panel title={t('verbList.title')} dir={dir} lang={lang}>
            <FilterGroup>
              <ModeToggle
                size="large"
                activeMode={SORT_ORDERS.indexOf(query.sort)}
                labels={SORT_ORDERS.map((order) => localizedSortOrder(t, order))}
                ariaLabel={t('verbsList.sort.title')}
                onClick={(index) => applySort(SORT_ORDERS[index])}
              />
            </FilterGroup>

            <Filters open={moreFiltersOpen} onToggle={(event) => setMoreFiltersOpen(event.currentTarget.open)}>
              <FiltersSummary>
                <DisclosureChevron />
                {t('verbsList.filter.more.label')}
                {activeFilterCount > 0 && <FilterCount>{activeFilterCount}</FilterCount>}
              </FiltersSummary>

              <FiltersBody>
                <FilterGroup>
                  <Subheading dir={dir} lang={lang}>
                    {t('verbsList.filter.form.title')}
                  </Subheading>
                  <FormFilterBar role="group" aria-label={t('aria.selectForm')}>
                    {([...FORMS.map(String), ...QUADRILITERAL_FORMS.map((form) => `${form}q`)] as const).map(
                      (option) => (
                        <SelectableButton
                          key={option}
                          id={`form-tab-${option}`}
                          type="button"
                          aria-pressed={query.filters.form === option}
                          active={query.filters.form === option}
                          disabled={isFilterDisabled(query.filters.form === option, withFormFilter(query, option))}
                          onClick={() => applyFormFilter(option)}
                        >
                          {formFilterLabel(option)}
                        </SelectableButton>
                      ),
                    )}
                  </FormFilterBar>
                </FilterGroup>

                <FilterGroup>
                  <Subheading dir={dir} lang={lang}>
                    {t('verbsList.filter.rootType.title')}
                  </Subheading>
                  <FilterBar role="group" aria-label={t('verbsList.filter.rootType.title')}>
                    {ROOT_TYPE_FILTERS.map((option) => (
                      <SelectableButton
                        key={option}
                        type="button"
                        aria-pressed={query.filters.root.includes(option)}
                        active={query.filters.root.includes(option)}
                        disabled={isFilterDisabled(query.filters.root.includes(option), withRootShape(query, option))}
                        onClick={() => applyRootShape(option)}
                      >
                        {localizedRootShape(t, option)}
                      </SelectableButton>
                    ))}
                  </FilterBar>
                </FilterGroup>

                <FilterGroup>
                  <Subheading dir={dir} lang={lang}>
                    {t('verbsList.filter.other.title')}
                  </Subheading>
                  <FilterBar role="group" aria-label={t('verbsList.filter.other.title')}>
                    {OTHER_FILTERS.map((option) => (
                      <SelectableButton
                        key={option.key}
                        type="button"
                        aria-pressed={query.filters.group === option.key}
                        active={query.filters.group === option.key}
                        disabled={isFilterDisabled(
                          query.filters.group === option.key,
                          withGroupFilter(query, option.key),
                        )}
                        onClick={() => applyGroupFilter(option.key)}
                      >
                        {option.label(t)}
                      </SelectableButton>
                    ))}
                  </FilterBar>
                </FilterGroup>
              </FiltersBody>
            </Filters>

            <VerbResults>
              <VerbList rows={Math.max(1, Math.ceil(paginatedVerbs.length / 2))}>
                {paginatedVerbs.map((verb) => (
                  <VerbIndexRow key={verb.id} verb={verb} />
                ))}
              </VerbList>
              {pageCount > 1 && (
                <PaginationBar dir={dir}>
                  <IconButton
                    aria-label={t('pagination.previous')}
                    title={t('pagination.previous')}
                    disabled={currentPage === 1}
                    onClick={() => setQueryParams(setQuery({ ...query, page: currentPage - 1 }))}
                  >
                    <PaginationArrow flip={dir === 'ltr'}>
                      <ArrowIcon />
                    </PaginationArrow>
                  </IconButton>
                  <PaginationStatus dir={dir} lang={lang}>
                    {t('pagination.page', { current: String(currentPage), total: String(pageCount) })}
                  </PaginationStatus>
                  <IconButton
                    aria-label={t('pagination.next')}
                    title={t('pagination.next')}
                    disabled={currentPage === pageCount}
                    onClick={() => setQueryParams(setQuery({ ...query, page: currentPage + 1 }))}
                  >
                    <PaginationArrow flip={dir === 'rtl'}>
                      <ArrowIcon />
                    </PaginationArrow>
                  </IconButton>
                </PaginationBar>
              )}
            </VerbResults>
          </Panel>
        </div>
      </Stack>
    </Main>
  )
}

const Main = styled('main')`
  width: 100%;
  display: grid;
  gap: 1rem;
  grid-auto-rows: min-content;
  align-items: start;
  max-width: 600px;
  margin: 0 auto;
  grid-template-columns: 1fr;
  grid-template-areas: 'search' 'verbList';

  @media (min-width: 960px) {
    gap: 1.25rem;
    column-gap: clamp(2rem, 4vw, 3.5rem);
    max-width: inherit;
    grid-template-columns: 1fr 1.5fr;
    grid-template-rows: auto auto 1fr;
    grid-template-areas:
      'search verbList';
  }

  &:focus {
    outline: none;
  }
`

const Stack = styled('div')<{ area: 'search' | 'verbList' }>`
  grid-area: ${({ area: gridArea }) => gridArea};
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-self: flex-start;
`

const Filters = styled('details')``

const FiltersBody = styled('div')`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-block-start: 1rem;
`

const FiltersSummary = styled('summary')`
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  cursor: pointer;
  font-weight: 500;
  color: var(--color-text-secondary);
  list-style: none;

  & > :first-child {
    align-self: center;
  }

  &::-webkit-details-marker {
    display: none;
  }
`

const FilterCount = styled('span')`
  min-width: 1.25rem;
  padding: 0.125rem 0.375rem;
  border-radius: var(--radius-pill);
  background: var(--color-text-primary);
  color: var(--color-bg-page);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
`

const FilterGroup = styled('section')`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`

const FilterBar = styled('div')`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const FormFilterBar = styled(FilterBar)`
  @media (max-width: 640px) {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, auto));
  }
`

const VerbList = styled('div')<{ rows: number }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: 2rem;

  & > :last-child {
    border-bottom-width: 0;
  }

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-flow: column;
    grid-template-rows: repeat(${({ rows }) => rows}, auto);

    & > :nth-child(${({ rows }) => rows}) {
      border-bottom-width: 0;
    }
  }

  & > * {
    min-width: 0;
  }
`

const PaginationBar = styled('div')`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.75rem;
  align-items: center;

  & > :first-child {
    justify-self: start;
  }

  & > :last-child {
    justify-self: end;
  }

  & > button:disabled {
    opacity: 0.45;
  }
`

const PaginationArrow = styled('span')<{ flip: boolean }>`
  display: grid;
  place-items: center;
  transform: ${({ flip }) => (flip ? 'rotate(180deg)' : 'none')};
`

const PaginationStatus = styled('div')`
  color: var(--color-text-secondary);
  font-size: 0.85rem;
  text-align: center;
`

const InlineVerbList = styled('div')`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const VerbResults = styled('div')`
  display: flex;
  flex-direction: column;
  gap: 3rem;
  outline: none;
  padding-top: 1rem;
`
