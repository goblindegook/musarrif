import { styled } from 'goober'
import { Fragment } from 'preact'
import { localizedExplanation } from '../../../../src/localization.explanation'
import type { NominalKind } from '../../../../src/paradigms/explanation'
import { resolveNominalExplanationLayers } from '../../../../src/paradigms/explanation'
import { deriveMasdar } from '../../../../src/paradigms/nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../../../src/paradigms/nominal/participle'
import { type DisplayVerb, formatFormLabel } from '../../../../src/paradigms/verbs'
import { AnnotatedArabic } from '../atoms/AnnotatedArabic'
import { ArabicDisplay } from '../atoms/ArabicDisplay'
import { useI18n } from '../hooks/useI18n'
import { Detail } from '../molecules/Detail'
import { ExplanationText } from '../molecules/ExplanationText'

interface NominalInsightsProps {
  verb: DisplayVerb
  nominal: NominalKind
  arabic: string | readonly string[]
}

export function NominalInsights({ verb, nominal, arabic }: NominalInsightsProps) {
  const { t } = useI18n()
  const formLabel = formatFormLabel(verb.form, verb.root.text)
  const masdarValues = Array.isArray(arabic) ? arabic : [arabic]
  const lexicalMasdarStartIndex = masdarValues.length - (nominal === 'masdar' ? (verb.lexicalMasdars?.length ?? 0) : 0)

  return (
    <>
      <ArabicDisplay>
        {nominal === 'masdar' ? (
          <MasdarList>
            {deriveMasdar(verb).map((masdar, index) => (
              <Fragment key={masdar}>
                <MasdarItem>
                  <span>
                    <AnnotatedArabic word={masdar} />
                  </span>
                  {index >= lexicalMasdarStartIndex && <MasdarNote>({t('meta.verbalNoun.lexical')})</MasdarNote>}
                </MasdarItem>
                {index < masdarValues.length - 1 && <MasdarSeparator>،</MasdarSeparator>}
              </Fragment>
            ))}
          </MasdarList>
        ) : nominal === 'activeParticiple' ? (
          <AnnotatedArabic word={deriveActiveParticiple(verb)} />
        ) : nominal === 'passiveParticiple' ? (
          <AnnotatedArabic word={derivePassiveParticiple(verb)} />
        ) : null}
      </ArabicDisplay>
      <VerbContextSection>
        <Detail label={t('meta.root')} valueDir="rtl" valueLang="ar">
          <RootLetters dir="rtl" lang="ar">
            {Array.from(verb.root.text).map((letter, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: list is static and never reordered, so position is its only identity
              <span key={i}>{letter}</span>
            ))}
          </RootLetters>
        </Detail>
        <Detail label={t('meta.form')} valueLang="en" valueDir="rtl">
          <FormNumeral>{formLabel}</FormNumeral>
        </Detail>
        <Detail label={t('meta.verb')} value={verb.lemma} valueLang="ar" valueDir="rtl" />
      </VerbContextSection>
      <ExplanationText
        paragraphs={localizedExplanation(t, resolveNominalExplanationLayers(verb, nominal, arabic))}
        showMorphemeMarkers
      />
    </>
  )
}

const VerbContextSection = styled('div')`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
`

const RootLetters = styled('div')`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.75rem;
`

const FormNumeral = styled('span')`
  font-weight: 600;
`

const MasdarList = styled('div')`
  display: inline-flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: baseline;
`

const MasdarItem = styled('div')`
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
`

const MasdarNote = styled('span')`
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text-secondary);
  -webkit-user-select: none;
  user-select: none;

  @media print {
    font-size: 0.7rem;
  }
`

const MasdarSeparator = styled('span')`
  margin-inline-end: 0.3rem;
  color: var(--color-text-muted);
  font-weight: 400;
`
