import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../../paradigms/nominal/participle.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { getVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, randomGeneratedVerb, randomNominalVerb, randomParticiple } from '../../dimensions.ts'
import { randomizeOptions, singleLetterWordDistractor, weakAlternativeRootDistractor } from '../../distractors.ts'
import { defineExercise, type Participle } from '../../exercises.ts'

export const verbParticipleExercise = defineExercise(
  'production',
  'verbParticiple',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const { kind, participle } = randomParticiple(verb)
    const answer = exerciseDiacritics(participle)
    const options = buildOptions(verb, answer, kind)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      word: exerciseDiacritics(verb.lemma),
      spokenWord: verb.lemma,
      options,
      answer: options.indexOf(answer),
      answerText: [participle],
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(verb, `${kind}Participle`, participle),
      inputModes: ['multiple-choice', 'keyboard', 'speech'],
    }
  },
  { minNominals: 1 },
)

function buildOptions(verb: DisplayVerb, answer: string, kind: Participle): readonly string[] {
  const generators = [
    formDistractor(verb, kind),
    rootDistractor(verb, kind),
    verb.root.tokens.some((t) => t.isWeak) ? weakRootDistractor(verb, kind) : null,
    singleLetterWordDistractor(answer),
    oppositeParticipleDistractor(verb, kind),
  ].filter((generator) => generator != null)

  return randomizeOptions(answer, generators)
}

function distractorParticiple(verb: DisplayVerb, kind: Participle): string {
  return exerciseDiacritics(
    kind === 'active' ? deriveActiveParticiple(verb) : derivePassiveParticiple({ ...verb, passive: undefined }),
  )
}

function formDistractor(verb: DisplayVerb, kind: Participle): () => string {
  return () => distractorParticiple(randomGeneratedVerb(verb.root.text), kind)
}

function rootDistractor(verb: DisplayVerb, kind: Participle): () => string {
  const rootGenerator = singleLetterWordDistractor(verb.root.text)
  return () => distractorParticiple(randomGeneratedVerb(rootGenerator(), verb.form), kind)
}

function weakRootDistractor(verb: DisplayVerb, kind: Participle): () => string {
  const rootGenerator = weakAlternativeRootDistractor(verb.root.text)
  return () => distractorParticiple(randomGeneratedVerb(rootGenerator(), verb.form), kind)
}

function oppositeParticipleDistractor(verb: DisplayVerb, kind: Participle): () => string {
  return () => distractorParticiple(getVerb(verb.root.text, verb.form), kind === 'active' ? 'passive' : 'active')
}
