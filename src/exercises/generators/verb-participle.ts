import { resolveNominalExplanationLayers } from '../../paradigms/explanation.ts'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../paradigms/nominal/participle.ts'
import type { DisplayVerb } from '../../paradigms/verbs.ts'
import { getVerb } from '../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomGeneratedVerb, randomNominalVerb } from '../dimensions.ts'
import { randomizeOptions, singleLetterWordDistractor, weakAlternativeRootDistractor } from '../distractors.ts'
import { defineExercise, type Participle } from '../exercises.ts'

export const verbParticipleExercise = defineExercise(
  'production',
  'verbParticiple',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const active = String(deriveActiveParticiple(verb))
    const passive = String(derivePassiveParticiple(verb))
    const kind: Participle = passive ? random(['active', 'passive']) : 'active'
    const answer = exerciseDiacritics(kind === 'active' ? active : passive)
    const options = buildOptions(verb, answer, kind)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      word: exerciseDiacritics(verb.lemma),
      spokenWord: verb.lemma,
      options,
      answer: options.indexOf(answer),
      answerText: [kind === 'active' ? active : passive],
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(
        verb,
        kind === 'active' ? 'activeParticiple' : 'passiveParticiple',
        kind === 'active' ? active : passive,
      ),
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

function formDistractor(verb: DisplayVerb, kind: Participle): () => string {
  return () => {
    const alternative = randomGeneratedVerb(verb.root.text)
    const participle = kind === 'active' ? deriveActiveParticiple(alternative) : derivePassiveParticiple(alternative)
    return exerciseDiacritics(participle)
  }
}

function rootDistractor(verb: DisplayVerb, kind: Participle): () => string {
  const rootGenerator = singleLetterWordDistractor(verb.root.text)

  return () => {
    const alternative = randomGeneratedVerb(rootGenerator(), verb.form)
    const participle = kind === 'active' ? deriveActiveParticiple(alternative) : derivePassiveParticiple(alternative)
    return exerciseDiacritics(participle)
  }
}

function weakRootDistractor(verb: DisplayVerb, kind: Participle): () => string {
  const rootGenerator = weakAlternativeRootDistractor(verb.root.text)

  return () => {
    const alternative = randomGeneratedVerb(rootGenerator(), verb.form)
    const participle = kind === 'active' ? deriveActiveParticiple(alternative) : derivePassiveParticiple(alternative)
    return exerciseDiacritics(participle)
  }
}

function oppositeParticipleDistractor(verb: DisplayVerb, kind: Participle): () => string {
  const alternative = getVerb(verb.root.text, verb.form)
  return () =>
    exerciseDiacritics(kind === 'active' ? derivePassiveParticiple(alternative) : deriveActiveParticiple(alternative))
}
