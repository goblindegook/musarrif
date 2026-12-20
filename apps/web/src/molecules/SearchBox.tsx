import { styled } from 'goober'
import { forwardRef } from 'preact/compat'
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { localizedParadigm, localizedPronoun } from '../../../../src/localization'
import { analyse, type Reading } from '../../../../src/paradigms/analyser'
import { normalizeQuery, search } from '../../../../src/paradigms/search'
import { applyDiacriticsPreference } from '../../../../src/paradigms/tokens'
import { type DisplayVerb, formatFormLabel } from '../../../../src/paradigms/verbs'
import { Overlay, type OverlayProps } from '../atoms/Overlay'
import { useI18n } from '../hooks/useI18n'

type Row = { kind: 'reading'; id: string; reading: Reading } | { kind: 'verb'; id: string; verb: DisplayVerb }

interface SearchProps {
  id?: string
  onSelect: (verb: DisplayVerb, reading?: Reading) => void
  selectedVerb?: DisplayVerb | null
}

export function Search({ id, onSelect, selectedVerb }: SearchProps) {
  const { t, gloss, lang, dir, hasLexicon, diacriticsPreference } = useI18n()
  const [query, setQuery] = useState('')
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [highligtedIndex, setHighlightedIndex] = useState(-1)
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 960)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const suggestionWrapperRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    window.addEventListener('resize', () => setIsMobile(window.innerWidth < 960), { signal: controller.signal })
    return () => controller.abort()
  }, [])

  const matchingVerbs = useMemo<DisplayVerb[]>(() => {
    if (normalizeQuery(query).length === 0) return []
    return search(query, { gloss, language: hasLexicon ? lang : 'none' })
  }, [hasLexicon, lang, query, gloss])

  const readings = useMemo(() => analyse(query), [query])

  const suggested = useMemo(() => matchingVerbs.slice(0, 20), [matchingVerbs])

  const readingRows = useMemo<Row[]>(
    () =>
      readings.map((reading, index) => ({
        kind: 'reading',
        id: `search-reading-${reading.verb.id}-${reading.paradigm}-${reading.pronoun ?? 'n'}-${index}`,
        reading,
      })),
    [readings],
  )
  const verbRows = useMemo<Row[]>(
    () => suggested.map((verb) => ({ kind: 'verb', id: `search-suggestion-${verb.id}`, verb })),
    [suggested],
  )
  const rows = useMemo(() => [...readingRows, ...verbRows], [readingRows, verbRows])

  useEffect(() => {
    setHighlightedIndex((current) => Math.max(Math.min(current, rows.length - 1), 0))
  }, [rows.length])

  useEffect(() => {
    if (!selectedVerb) return
    setQuery(selectedVerb.lemma)
    setSuggestionsOpen(false)
  }, [selectedVerb])

  useEffect(() => {
    if (!suggestionsOpen || highligtedIndex < 0 || !rows[highligtedIndex]) return
    document.getElementById(rows[highligtedIndex].id)?.scrollIntoView({ block: 'nearest' })
  }, [highligtedIndex, rows, suggestionsOpen])

  const handleSelect = useCallback(
    (row: Row) => {
      const verb = row.kind === 'reading' ? row.reading.verb : row.verb
      if (row.kind === 'reading') onSelect(verb, row.reading)
      else onSelect(verb)
      setQuery(verb.lemma)
      setSuggestionsOpen(false)
      inputRef.current?.blur?.()
    },
    [onSelect],
  )

  const inputDir = useMemo<'ltr' | 'rtl'>(() => {
    const latinCount = Array.from(query).filter((c) => /[a-zA-Z]/.test(c)).length
    const arabicCount = Array.from(query).filter((c) => /[\u0600-\u06FF]/.test(c)).length
    if (query.length === 0) return lang === 'ar' ? 'rtl' : 'ltr'
    return latinCount > arabicCount ? 'ltr' : 'rtl'
  }, [query, lang])

  const renderRow = (row: Row, index: number) => {
    const isHighlighted = index === highligtedIndex
    const verb = row.kind === 'reading' ? row.reading.verb : row.verb
    const formLabel = formatFormLabel(verb.form, verb.root.text)
    const reading = row.kind === 'reading' ? row.reading : undefined
    const tenseLabel = reading && localizedParadigm(t, reading.paradigm)
    const pronounLabel = reading?.pronoun && localizedPronoun(t, reading.pronoun, true)
    return (
      <SuggestionItem
        id={row.id}
        type="button"
        key={row.id}
        role="option"
        aria-selected={isHighlighted}
        highlighted={isHighlighted}
        onPointerDown={(event) => {
          event.preventDefault()
          event.stopPropagation()
        }}
        onFocus={() => setSuggestionsOpen(true)}
        onMouseEnter={() => setHighlightedIndex(index)}
        onClick={(event) => {
          event.preventDefault()
          handleSelect(row)
        }}
        aria-label={[
          verb.lemma,
          t('meta.form.withNumber', { form: formLabel }),
          lang !== 'ar' && gloss(verb.id),
          tenseLabel,
          pronounLabel,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {reading ? (
          <ReadingLabel dir={dir} lang={lang}>
            {lang !== 'ar' && <ReadingGloss>{gloss(verb.id)}</ReadingGloss>}
            <ReadingDetail>
              {lang !== 'ar' && ' · '}
              <ReadingTense>{tenseLabel}</ReadingTense>
              {pronounLabel && ` · ${pronounLabel}`}
            </ReadingDetail>
          </ReadingLabel>
        ) : (
          lang !== 'ar' && (
            <SuggestionItemTranslation dir={dir} lang={lang}>
              {gloss(verb.id)}
            </SuggestionItemTranslation>
          )
        )}
        <SuggestionItemVerb>
          <SuggestionItemVerbLabel dir="rtl" lang="ar">
            {applyDiacriticsPreference(verb.lemma, diacriticsPreference)}
          </SuggestionItemVerbLabel>
          <SuggestionItemVerbForm>{formLabel}</SuggestionItemVerbForm>
        </SuggestionItemVerb>
      </SuggestionItem>
    )
  }

  return (
    <>
      {suggestionsOpen && isMobile && <MobileOverlay zIndex={100} onClick={() => setSuggestionsOpen(false)} />}
      <SuggestionContainer
        data-tour-step="0"
        ref={suggestionWrapperRef}
        isActive={suggestionsOpen}
        onBlur={(event: FocusEvent) => {
          if (!isMobile && !suggestionWrapperRef.current?.contains?.(event.relatedTarget as Node | null)) {
            setSuggestionsOpen(false)
          }
        }}
      >
        <Input
          id={id}
          value={applyDiacriticsPreference(query, diacriticsPreference)}
          onInput={(event) => {
            const value = (event.target as HTMLInputElement).value
            setQuery(value)
            setSuggestionsOpen(true)
          }}
          onFocus={() => {
            if (isMobile) window.scrollTo({ top: 0 })
            setSuggestionsOpen(true)
          }}
          onBlur={(event) => {
            if (isMobile) return
            if (suggestionWrapperRef.current?.contains?.(event.relatedTarget as Node)) return

            setTimeout(() => {
              if (suggestionWrapperRef.current?.contains?.(document.activeElement)) return
              setSuggestionsOpen(false)
            }, 0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              if (rows.length > 0) setSuggestionsOpen(true)
              setHighlightedIndex((current) => Math.min(current + 1, rows.length - 1))
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault()
              setHighlightedIndex((current) => Math.max(current - 1, 0))
            }
            if (event.key === 'Enter') {
              event.preventDefault()
              const row = rows[Math.max(highligtedIndex, 0)]
              if (row) handleSelect(row)
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              setSuggestionsOpen(false)
              setHighlightedIndex(-1)
              inputRef.current?.blur?.()
            }
          }}
          ref={inputRef}
          placeholder={t('placeholder')}
          dir={inputDir}
          lang={query.length === 0 || inputDir !== 'rtl' ? lang : 'ar'}
          inputMode="text"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          type="search"
          aria-label={t('verbLabel')}
          role="combobox"
          aria-expanded={suggestionsOpen}
          aria-controls={suggestionsOpen && rows.length > 0 ? `${id ?? 'verb-search'}-suggestions` : ''}
          aria-autocomplete="list"
          aria-activedescendant={highligtedIndex >= 0 ? rows[highligtedIndex]?.id : undefined}
        />

        {suggestionsOpen && rows.length > 0 && (
          <SuggestionMenu id={`${id ?? 'verb-search'}-suggestions`} role="listbox" aria-label={t('verbLabel')}>
            {readingRows.length > 0 && (
              <SuggestionGroup aria-labelledby={`${id ?? 'verb-search'}-readings-heading`}>
                <SectionHeader id={`${id ?? 'verb-search'}-readings-heading`}>
                  {t('search.matchingForms')}
                </SectionHeader>
                {readingRows.map((row, index) => renderRow(row, index))}
              </SuggestionGroup>
            )}
            {verbRows.length > 0 && (
              <SuggestionGroup aria-labelledby={`${id ?? 'verb-search'}-verbs-heading`}>
                <SectionHeader id={`${id ?? 'verb-search'}-verbs-heading`}>{t('search.verbs')}</SectionHeader>
                {verbRows.map((row, index) => renderRow(row, readingRows.length + index))}
              </SuggestionGroup>
            )}
          </SuggestionMenu>
        )}
      </SuggestionContainer>
    </>
  )
}

const SuggestionContainer = styled('search', forwardRef)<{ isActive?: boolean }>`
  position: relative;
  width: 100%;
  box-sizing: border-box;
  z-index: 1;

  ${({ isActive }) =>
    isActive &&
    `
      position: fixed;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      top: 0;
      left: 0;
      right: 0;
      z-index: 101;
      height: 5rem;
      gap: 0;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: var(--color-bg-page);
        z-index: 101;
      }

      @media (min-width: 960px) {
        position: relative;
        display: block;
        top: auto;
        left: auto;
        right: auto;
        z-index: auto;
        padding: 0;
        height: auto;

        &::before {
          display: none;
        }
      }
  `}
`

const Input = styled('input', forwardRef)`
  border-radius: var(--radius);
  border: 1px solid var(--color-border-input);
  padding: 0.9rem 1rem;
  font-size: 1.1rem;
  line-height: 1;
  font-family: 'Noto Sans Arabic', system-ui, sans-serif;
  color: var(--color-text-primary);
  background: var(--color-bg-input);
  width: 100%;
  box-sizing: border-box;
  appearance: none;
  transition: background 120ms ease, border-color 120ms ease, box-shadow 120ms ease;
  position: relative;
  z-index: 103;

  &::-webkit-search-decoration,
  &::-webkit-search-cancel-button,
  &::-webkit-search-results-button,
  &::-webkit-search-results-decoration {
    -webkit-appearance: none;
  }

  &::placeholder {
    direction: inherit;
    text-align: inherit;
  }

  &:hover {
    background: var(--color-bg-surface);
    border-color: var(--color-border-input);
  }

  &:focus {
    outline: 3px solid var(--color-focus-outline);
    border-color: var(--color-accent);
  }
`

const SuggestionMenu = styled('div')<{ active?: boolean }>`
  position: absolute;
  top: 100%;
  left: -1rem;
  right: -1rem;
  box-sizing: border-box;
  border: 1px solid var(--color-border);
  border-radius: 0;
  border-left: none;
  border-right: none;
  background: var(--color-bg-surface);
  width: calc(100% + 1rem);
  z-index: 102;
  max-height: calc(100vh - 5rem);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;

  @media (min-width: 960px) {
    left: 0;
    right: 0;
    width: 100%;
    margin-top: 0.35rem;
    border-radius: var(--radius);
    border-left: 1px solid var(--color-border);
    border-right: 1px solid var(--color-border);
    z-index: 5;
    max-height: 20rem;
  }
`

const SuggestionItem = styled('button')<{ highlighted?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0.8rem 1.5rem;
  border: none;
  background: ${({ highlighted }) => (highlighted ? 'var(--color-bg-surface-secondary)' : 'var(--color-bg-surface)')};
  color: ${({ highlighted }) => (highlighted ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)')};
  cursor: pointer;
  text-align: left;
  transition: background 120ms ease, color 120ms ease;

  &:hover small {
    color: var(--color-text-primary);
  }

  @media (min-width: 960px) {
    padding: 0.25rem 1rem;
  }
`

const SuggestionGroup = styled('fieldset')`
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
`

const SectionHeader = styled('h3')`
  position: sticky;
  top: 0;
  z-index: 1;
  margin: 0;
  padding: 0.5rem 1.5rem;
  background: var(--color-bg-surface);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;

  @media (min-width: 960px) {
    padding: 0.5rem 1rem;
  }
`

const ReadingLabel = styled('span')`
  font-size: 0.8rem;
  margin-left: 0.5rem;
`

const ReadingGloss = styled('span')`
  color: var(--color-text-primary);
`

const ReadingDetail = styled('span')`
  color: var(--color-text-muted);
`

const ReadingTense = styled('span')`
  text-transform: lowercase;
`

const SuggestionItemVerbLabel = styled('span')`
  font-size: 1.2rem;
  font-weight: 500;
`

const SuggestionItemVerbForm = styled('small')`
  color: var(--color-text-secondary);
  margin-left: 0.5rem;
  transition: color 120ms ease;
`

const SuggestionItemTranslation = styled('span')`
  color: var(--color-text-secondary);
  margin-left: 0.5rem;
  transition: color 120ms ease;
  font-size: 0.8rem;
`

const SuggestionItemVerb = styled('div')`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: space-between;

  & small {
    width: 0.75rem;
    text-align: center;
  }
`

const MobileOverlay = styled(Overlay)<OverlayProps>`
  @media (min-width: 960px) {
    display: none;
  }
`
