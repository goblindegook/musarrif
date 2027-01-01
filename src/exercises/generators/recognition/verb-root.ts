import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import type { Verb } from '../../../paradigms/verbs.ts'
import { randomConjugation, randomVerb } from '../../dimensions.ts'
import { randomizeOptions, readingsOf, rootDistractors } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbRootExercise = defineExercise(
  'recognition',
  'verbRoot',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const { tense, pronoun } = randomConjugation(verb, profile, constraints)
    const conjugatedVerb = String(conjugate(verb, tense)[pronoun][0] ?? '')
    const explanation = resolveVerbExplanationLayers(verb, tense, pronoun)

    const { options, answer } = buildOptions(verb, conjugatedVerb)

    return {
      dimensions: ['forms', 'rootTypes'],
      spokenWord: conjugatedVerb,
      options: options.map((option) => Array.from(option).join(' ')),
      answer,
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { conjugated: true, weight: 2 },
)

function buildOptions(verb: Verb, word: string) {
  const verbRoots = readingsOf(word)
    .filter((reading) => reading.pronoun != null)
    .map((reading) => reading.verb.root.text)

  return randomizeOptions(verb.root.text, rootDistractors(verb, word), verbRoots, [normalizeHamza])
}
