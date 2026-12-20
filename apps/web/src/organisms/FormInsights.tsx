import { styled } from 'goober'
import { useMemo } from 'preact/hooks'
import {
  localizedExplanation,
  localizedFormMeaning,
  localizedFormRelationship,
} from '../../../../src/localization.explanation'
import { conjugate } from '../../../../src/paradigms/conjugation'
import { resolveVerbExplanationLayers, toFormDescriptor } from '../../../../src/paradigms/explanation'
import { applyDiacriticsPreference } from '../../../../src/paradigms/tokens'
import { type DisplayVerb, getVerb, isTriliteralFormIDisplayVerb, verbs } from '../../../../src/paradigms/verbs'
import { ArabicDisplay } from '../atoms/ArabicDisplay'
import { FormattedText } from '../atoms/FormattedText'
import { Heading } from '../atoms/Heading'
import { InlineVerbList } from '../atoms/InlineVerbList'
import { Text } from '../atoms/Text'
import { useI18n } from '../hooks/useI18n'
import { VerbPill } from '../molecules/VerbPill'

const getVowelPattern = (verb: DisplayVerb): string => {
  const templateRoot = verb.root.tokens.length > 3 ? 'فعلل' : 'فعل'
  const synthetic = isTriliteralFormIDisplayVerb(verb)
    ? getVerb(templateRoot, 1, verb.vowels)
    : getVerb(templateRoot, verb.form)
  return [synthetic.lemma, String(conjugate(synthetic, 'active.present.indicative')['3ms'][0])].join(' / ')
}

export const FormInsights = ({ verb }: { verb: DisplayVerb }) => {
  const { t, dir, lang, diacriticsPreference } = useI18n()
  const pattern = applyDiacriticsPreference(getVowelPattern(verb), diacriticsPreference)
  const formExplanationParagraph = useMemo(() => {
    const { paradigmRoots, paradigmForm, arabic, form, formRoot } = resolveVerbExplanationLayers(
      verb,
      'active.past',
      '3ms',
    )
    return (
      localizedExplanation(t, { category: 'verb', paradigmRoots, paradigmForm, arabic, form, formRoot })[0]
        ?.map((s) => s.text)
        .join(' ') ?? ''
    )
  }, [verb, t])

  const formInsightExamples = useMemo<DisplayVerb[]>(() => {
    const pool = verbs.filter(
      (example) => example.form === verb.form && example.root.tokens.length === verb.root.tokens.length,
    )
    const shuffled = pool.sort(() => Math.random() - 0.5)
    return shuffled.slice(0, 5)
  }, [verb.form, verb.root.tokens.length])

  return (
    <>
      <SemanticAnchor dir={dir} lang={lang}>
        {localizedFormMeaning(t, toFormDescriptor(verb))}
      </SemanticAnchor>
      <ArabicDisplay>{pattern}</ArabicDisplay>
      {formExplanationParagraph && (
        <FormattedText
          dir={dir}
          lang={lang}
          text={applyDiacriticsPreference(formExplanationParagraph, diacriticsPreference)}
        />
      )}
      {verb.root.tokens.length === 3 && (
        <Text dir={dir} lang={lang}>
          {localizedFormRelationship(t, verb.form)}
        </Text>
      )}
      <Heading dir={dir} lang={lang}>
        {t('formInfo.examples')}
      </Heading>
      <InlineVerbList>
        {formInsightExamples.map((example) => (
          <VerbPill key={example.id} verb={example} />
        ))}
      </InlineVerbList>
    </>
  )
}

const SemanticAnchor = styled('p')`
  font-size: 1.25rem;
  font-weight: 700;
  text-align: center;
  color: var(--color-text-emphasis);
  margin: 0 0 0.75rem;
  letter-spacing: 0.01em;
`
