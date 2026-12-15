import { styled } from 'goober'
import { useMemo } from 'preact/hooks'
import { localizedRootDescription } from '../../../../src/localization.explanation.ts'
import { analyzeRoot } from '../../../../src/paradigms/roots.ts'
import { tokenize } from '../../../../src/paradigms/tokens.ts'
import { findVerbsByRoot } from '../../../../src/paradigms/verbs.ts'
import { FormattedText } from '../atoms/FormattedText.tsx'
import { Heading } from '../atoms/Heading.tsx'
import { InlineVerbList } from '../atoms/InlineVerbList.tsx'
import { Text } from '../atoms/Text.tsx'
import { useI18n } from '../hooks/useI18n.tsx'
import { VerbPill } from '../molecules/VerbPill'

export const RootInsights = ({ root, rootId }: { root: string; rootId: string }) => {
  const { t, gloss, dir, lang } = useI18n()
  const rootAnalysis = analyzeRoot(tokenize(root))
  const rootGloss = gloss(rootId)
  const derivedForms = useMemo(() => findVerbsByRoot(root).toSorted((a, b) => a.form - b.form), [root])
  return (
    <>
      <RootDisplay>
        {rootGloss != null && (
          <Text dir={dir} lang={lang}>
            <em>
              <q>{rootGloss}</q>
            </em>
          </Text>
        )}
        <RootLetters dir="rtl" lang="ar">
          {Array.from(root).map((letter, index) => {
            const isWeak = rootAnalysis.weakPositions.includes(index)
            const isHamza = rootAnalysis.hamzaPositions.includes(index)
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: list is static and never reordered, so position is its only identity
              <RootLetter key={index} weak={isWeak} hamza={isHamza}>
                {letter}
                {isWeak && <RootLetterAnnotation>{t('rootInfo.annotation.weak')}</RootLetterAnnotation>}
                {isHamza && <RootLetterAnnotation>{t('rootInfo.annotation.hamzated')}</RootLetterAnnotation>}
              </RootLetter>
            )
          })}
        </RootLetters>
      </RootDisplay>
      <FormattedText dir={dir} lang={lang} text={localizedRootDescription(t, rootAnalysis)} />
      {rootAnalysis.type.includes('biliteral') && (
        <Text dir={dir} lang={lang}>
          {t('rootInfo.biliteral.description')}
        </Text>
      )}
      {derivedForms.length > 0 && (
        <>
          <Heading dir={dir} lang={lang}>
            {t('rootInfo.forms')}
          </Heading>
          <InlineVerbList>
            {derivedForms.map((v) => (
              <VerbPill key={v.id} verb={v} />
            ))}
          </InlineVerbList>
        </>
      )}
    </>
  )
}

const RootDisplay = styled('div')`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem 4rem;
  background: var(--color-bg-surface-secondary);
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  margin-bottom: 1rem;
`

const RootLetters = styled('div')`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: center;
  gap: 1.5rem;
`

const RootLetter = styled('span')<{ weak?: boolean; hamza?: boolean }>`
  font-size: 2rem;
  font-weight: 600;
  color: ${(props) => (props.weak || props.hamza ? 'var(--color-text-emphasis)' : 'var(--color-text-primary)')};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  position: relative;
  min-width: 3rem;
  min-height: 3rem;
  flex: 0 0 auto;
  -webkit-user-select: text;
  user-select: text;
`

const RootLetterAnnotation = styled('small')`
  font-size: 0.65rem;
  color: var(--color-text-emphasis);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 500;
  margin-top: 0.25rem;
  -webkit-user-select: none;
  user-select: none;
`
