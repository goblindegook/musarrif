import { styled } from 'goober'
import { useEffect } from 'preact/hooks'
import {
  localizedMood,
  localizedParadigm,
  localizedPronoun,
  localizedSimpleTense,
  localizedVoice,
} from '../../../../src/localization'
import { conjugate } from '../../../../src/paradigms/conjugation'
import { ARABIC_PRONOUNS, PRONOUN_IDS, type PronounId } from '../../../../src/paradigms/pronouns'
import { ALL_TENSES, type Mood, type Tense, type VerbTense, type Voice } from '../../../../src/paradigms/tense'
import { applyDiacriticsPreference, type DiacriticsPreference } from '../../../../src/paradigms/tokens'
import type { DisplayVerb } from '../../../../src/paradigms/verbs'
import { getAvailableParadigms } from '../../../../src/paradigms/verbs'
import { useI18n } from '../hooks/useI18n'
import { CopyButton } from '../molecules/CopyButton'
import { SpeechButton } from '../molecules/SpeechButton'
import { TabBar, TabButton, TabPanel } from '../molecules/Tabs'
import { ConjugationInsights } from './ConjugationInsights'

interface ConjugationProps {
  verb: DisplayVerb
  voice: Voice
  diacriticsPreference?: DiacriticsPreference
  highlightedPronoun?: PronounId
  onTenseChange: (tense: Tense) => void
  onMoodChange: (mood: Mood) => void
  onVoiceChange: (voice: Voice) => void
}

interface PastConjugationProps extends ConjugationProps {
  tense: 'past'
  mood?: undefined
}

interface PresentConjugationProps extends ConjugationProps {
  tense: 'present'
  mood: Mood
}

interface FutureConjugationProps extends ConjugationProps {
  tense: 'future'
  mood?: undefined
}

interface ImperativeConjugationProps extends ConjugationProps {
  tense: 'imperative'
  mood?: never
}

export type ConjugationTableProps =
  | PastConjugationProps
  | PresentConjugationProps
  | FutureConjugationProps
  | ImperativeConjugationProps

export function ConjugationTable({
  verb,
  voice,
  tense,
  mood,
  onTenseChange,
  onMoodChange,
  onVoiceChange,
  diacriticsPreference = 'all',
  highlightedPronoun,
}: ConjugationTableProps) {
  const { t, dir, lang } = useI18n()
  const availableParadigms = getAvailableParadigms(verb)
  const availableVoices = VOICE_OPTIONS.filter((v) => availableParadigms.some((p) => p.startsWith(`${v}.`)))
  const selectedVoice: Voice = availableVoices.includes(voice) ? voice : (availableVoices[0] ?? 'active')
  const verbTense: VerbTense =
    tense === 'imperative'
      ? 'active.imperative'
      : tense === 'present'
        ? `${selectedVoice}.present.${mood}`
        : `${selectedVoice}.${tense}`
  const availableTenses = TENSE_OPTIONS[selectedVoice].filter((t) =>
    availableParadigms.some((p) => p === `${selectedVoice}.${t}` || p.startsWith(`${selectedVoice}.${t}.`)),
  )
  const moodOptions = MOOD_OPTIONS
  const paradigms = ALL_TENSES.filter((paradigm) => availableParadigms.includes(paradigm))

  return (
    <TabsContainer>
      <TabBlock>
        <TabBar role="tablist" aria-label={t('aria.selectVoice')}>
          {availableVoices.map((option) => (
            <TabButton
              type="button"
              key={option}
              active={option === selectedVoice}
              hasChildren
              role="tab"
              id={`voice-tab-${option}`}
              aria-selected={option === selectedVoice}
              aria-controls={panelId(tabId(option, tense, mood))}
              tabIndex={option === selectedVoice ? 0 : -1}
              aria-label={localizedVoice(t, option)}
              onClick={() => onVoiceChange(option)}
              onKeyDown={tabKeyDown(availableVoices, option, 'voice-tab', onVoiceChange)}
              dir={dir}
              lang={lang}
              fluid
            >
              {localizedVoice(t, option)}
            </TabButton>
          ))}
        </TabBar>
        <TenseBlock>
          <SubTabBar wrap role="tablist" aria-label={t('aria.selectTense')}>
            {availableTenses.map((option) => (
              <TabButton
                type="button"
                key={option}
                active={option === tense}
                hasChildren={option === 'present'}
                role="tab"
                id={`tense-tab-${option}`}
                aria-selected={option === tense}
                aria-controls={panelId(
                  tabId(selectedVoice, option, option === 'present' ? (mood ?? 'indicative') : undefined),
                )}
                tabIndex={option === tense ? 0 : -1}
                aria-label={localizedSimpleTense(t, option)}
                onClick={() => onTenseChange(option)}
                onKeyDown={tabKeyDown(availableTenses, option, 'tense-tab', onTenseChange)}
                dir={dir}
                lang={lang}
                fluid
              >
                {localizedSimpleTense(t, option)}
              </TabButton>
            ))}
          </SubTabBar>
          {tense === 'present' && (
            <SubTabBar role="tablist" aria-label={t('aria.selectMood')}>
              {moodOptions.map((option) => (
                <TabButton
                  type="button"
                  key={option}
                  active={option === mood}
                  role="tab"
                  id={`mood-tab-${option}`}
                  aria-selected={option === mood}
                  aria-controls={panelId(tabId(selectedVoice, 'present', option))}
                  tabIndex={option === mood ? 0 : -1}
                  aria-label={localizedMood(t, option)}
                  size="compact"
                  onClick={() => onMoodChange(option)}
                  onKeyDown={tabKeyDown(moodOptions, option, 'mood-tab', onMoodChange)}
                  dir={dir}
                  lang={lang}
                >
                  {localizedMood(t, option)}
                </TabButton>
              ))}
            </SubTabBar>
          )}
        </TenseBlock>
      </TabBlock>
      {paradigms.map((paradigm) => {
        const [pVoice, pTense, pMood] = paradigm.split('.')
        return (
          <ParadigmPanel
            key={paradigm}
            role="tabpanel"
            id={panelId(tabId(pVoice, pTense, pMood))}
            aria-label={localizedParadigm(t, paradigm)}
            data-selected={paradigm === verbTense ? 'true' : 'false'}
            data-print={paradigm.endsWith('.future') ? 'omit' : undefined}
          >
            <ParadigmTable
              verb={verb}
              verbTense={paradigm}
              diacriticsPreference={diacriticsPreference}
              interactive={paradigm === verbTense}
              highlightedPronoun={paradigm === verbTense ? highlightedPronoun : undefined}
            />
          </ParadigmPanel>
        )
      })}
    </TabsContainer>
  )
}

const panelId = (id: string) => `conjugation-panel-${id}`

interface ParadigmTableProps {
  verb: DisplayVerb
  verbTense: VerbTense
  diacriticsPreference: DiacriticsPreference
  interactive: boolean
  highlightedPronoun?: PronounId
}

function ParadigmTable({ verb, verbTense, diacriticsPreference, interactive, highlightedPronoun }: ParadigmTableProps) {
  const { t, dir, lang } = useI18n()
  const conjugations = conjugate(verb, verbTense)

  // biome-ignore lint/correctness/useExhaustiveDependencies: the tense change swaps which panel owns the marked row
  useEffect(() => {
    if (highlightedPronoun != null) document.getElementById(highlightedPronoun)?.scrollIntoView({ block: 'center' })
  }, [highlightedPronoun, verbTense])

  return (
    <Table dir="rtl">
      <thead>
        <Row>
          <TableHeadCell scope="col">
            <HeadLabel>{t('table.pronoun')}</HeadLabel>
          </TableHeadCell>
          <VerbHeadCell scope="col" colspan={2}>
            {localizedParadigm(t, verbTense)}
          </VerbHeadCell>
        </Row>
      </thead>
      <TableBody>
        {PRONOUN_IDS.map((pronoun) => {
          const [conjugation, ...others] = conjugations[pronoun]

          if (conjugation == null)
            return (
              <BlankRow key={pronoun}>
                <PronounCell scope="row" />
                <VerbCell dir="rtl" lang="ar">
                  {'\u00a0'}
                </VerbCell>
                <ActionCell />
              </BlankRow>
            )

          const displayText = applyDiacriticsPreference(String(conjugation), diacriticsPreference)
          const otherForms = [
            ...new Set(others.map((word) => applyDiacriticsPreference(String(word), diacriticsPreference))),
          ].filter((form) => form !== displayText)

          return (
            <Row key={pronoun} marked={pronoun === highlightedPronoun}>
              <PronounCell scope="row" id={pronoun === highlightedPronoun ? pronoun : undefined}>
                <span dir="rtl" lang="ar">
                  {applyDiacriticsPreference(ARABIC_PRONOUNS[pronoun], diacriticsPreference)}
                </span>
                <PronounDescription dir={dir} lang={lang} marked={pronoun === highlightedPronoun}>
                  {localizedPronoun(t, pronoun, true)}
                </PronounDescription>
              </PronounCell>
              <VerbCell dir="rtl" lang="ar">
                {displayText}
                {otherForms.length > 0 && <OtherForms>{`، ${otherForms.join('، ')}`}</OtherForms>}
              </VerbCell>

              <ActionCell>
                {interactive && (
                  <ActionButtons>
                    <CopyButton text={displayText} ariaLabel={t('aria.copy', { text: displayText })} />
                    <SpeechButton
                      text={String(conjugation)}
                      lang="ar"
                      ariaLabel={t('aria.speak', { text: String(conjugation) })}
                    />
                    <ConjugationInsights
                      verb={verb}
                      verbTense={verbTense}
                      pronoun={pronoun}
                      arabic={String(conjugation)}
                    />
                  </ActionButtons>
                )}
              </ActionCell>
            </Row>
          )
        })}
      </TableBody>
    </Table>
  )
}

const tabId = (...parts: (string | undefined)[]) => parts.join('.')

function tabKeyDown<T extends string>(
  options: readonly T[],
  current: T,
  idPrefix: string,
  onChange: (next: T) => void,
) {
  return (e: KeyboardEvent) => {
    const idx = options.indexOf(current)
    let next: number
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % options.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + options.length) % options.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = options.length - 1
    else return
    e.preventDefault()
    document.getElementById(`${idPrefix}-${options[next]}`)?.focus()
    onChange(options[next])
  }
}

const VOICE_OPTIONS: readonly Voice[] = ['active', 'passive']

const TENSE_OPTIONS: Readonly<Record<Voice, readonly Tense[]>> = {
  active: ['past', 'present', 'future', 'imperative'],
  passive: ['past', 'present', 'future'],
} as const

const MOOD_OPTIONS: readonly Mood[] = ['indicative', 'subjunctive', 'jussive']

const TabsContainer = styled('nav')`
  display: flex;
  flex-direction: column;
  background: transparent;

  @media print {
    background: #fff;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    align-items: start;
    gap: 6mm 4mm;
  }
`

const ParadigmPanel = styled(TabPanel)`
  &[data-selected='false'] {
    display: none;
  }

  @media print {
    padding-top: 0;
    break-inside: avoid;

    &[data-selected='false'] {
      display: flex;
    }

    &[data-print='omit'] {
      display: none;
    }
  }
`

const TabBlock = styled('div')`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 0rem 0.35rem;

  @media (min-width: 480px) {
    padding: 1rem 1.25rem 0.35rem;
  }

  @media (min-width: 720px) {
    padding: 1.5rem 0 0.35rem;
  }

  @media print {
    display: none;
  }
`

const SubTabBar = styled(TabBar)`
  background: linear-gradient(to bottom, var(--color-bg-accent) 0%, transparent 50%);
  border-top: 1px solid var(--color-accent);
  margin-top: -4px;
  padding: 0.75rem 0;
`

const TenseBlock = styled('div')`
  display: flex;
  flex-direction: column;
  gap: 0;
`

const Table = styled('table')`
  width: 100%;
  border-collapse: collapse;
  font-size: 1.05rem;
  direction: rtl;
  border: none;

  @media print {
    font-size: 0.62rem;
    line-height: 1.05;
    thead tr {
      border-top: none;
      border-bottom: 0.5px solid #e2ddd4;
    }
    tbody td:last-child {
      display: none;
    }
  }
`

const TableBody = styled('tbody')`
  tr:last-of-type {
    border-bottom: none;
  }

  tr:last-of-type td {
    padding-bottom: 1.25rem;
  }

  tr:nth-child(odd) {
    background: var(--color-bg-surface-secondary);
  }

  @media print {
    tr:last-of-type td {
      padding-bottom: 0.28rem;
    }

    tr:nth-child(odd) {
      background: transparent;
    }
  }
`

const Row = styled('tr')<{ marked?: boolean }>`
  color: ${({ marked }) => (marked ? 'var(--color-text-emphasis)' : 'inherit')};
  border-bottom: 1px solid var(--color-border);

  @media print {
    border-top: 0.5px solid #e2ddd4;
    border-bottom: 0.5px solid #e2ddd4;
  }
`

const BlankRow = styled(Row)`
  display: none;

  @media print {
    display: table-row;
    border-style: dashed;
    border-color: transparent;
  }
`

const PronounCell = styled('th')`
  padding: 0.6rem 0.75rem;
  text-align: left;
  font-weight: 600;
  letter-spacing: 0.01em;
  vertical-align: middle;

  span {
    font-size: 1.2rem;
  }

  @media (min-width: 480px) {
    padding: 0.6rem 1.25rem;
  }

  @media print {
    width: 1%;
    white-space: nowrap;
    padding: 0.28rem 0 0.28rem 0.2rem;
    font-weight: 400;
    color: #4d4d4d;

    span {
      font-size: 0.5rem;
      line-height: 1.05;
    }
  }
`

const PronounDescription = styled('small')<{ marked?: boolean }>`
  display: block;
  font-size: 0.85rem;
  font-style: italic;
  color: ${({ marked }) => (marked ? 'var(--color-text-emphasis)' : 'var(--color-text-secondary)')};

  @media print {
    display: none;
  }
`

const OtherForms = styled('span')`
  font-weight: 400;
  color: var(--color-text-secondary);
`

const VerbCell = styled('td')`
  width: 65%;
  padding: 0.6rem;
  font-weight: 600;
  text-align: right;
  font-size: 1.6rem;
  vertical-align: middle;
  -webkit-user-select: text;
  user-select: text;

  @media (min-width: 480px) {
    font-size: 1.8rem;
  }

  @media print {
    width: auto;
    padding: 0.28rem 0.2rem;
    font-size: 0.88rem;
    line-height: 1.05;
  }
`

const HeadLabel = styled('span')`
  @media print {
    display: none;
  }
`

const TableHeadCell = styled('th')`
  text-align: left;
  padding: 0.6rem 0.75rem;
  background: transparent;
  vertical-align: middle;

  @media (min-width: 480px) {
    padding: 0.6rem 1.25rem;
  }

  @media print {
    padding: 0.1rem 0.25rem;
    font-size: 0.5rem;
    line-height: 1.05;
    background: transparent;
    white-space: nowrap;
  }
`

const VerbHeadCell = styled(TableHeadCell)`
  text-align: right;
  padding: 0.6rem;
  width: 65%;

  @media print {
    padding: 0.1rem 0.2rem;
  }
`

const ActionCell = styled('td')`
  padding: 0.75rem;
  vertical-align: middle;

  @media (min-width: 480px) {
    padding: 0.75rem 1.25rem;
  }

  @media print {
    display: none;
  }
`

// Hidden by opacity, not visibility, so the buttons stay in the tab order and the accessibility tree.
const ActionButtons = styled('div')`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;

  @media (hover: hover) and (pointer: fine) {
    opacity: 0;
    transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1);

    tr:hover &,
    &:focus-within {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media print {
    display: none;
  }
`
