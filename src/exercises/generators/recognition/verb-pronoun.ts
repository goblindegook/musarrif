import { shuffle } from '@pacote/shuffle'
import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import { ARABIC_PRONOUNS, type PronounId } from '../../../paradigms/pronouns.ts'
import {
  type DimensionProfile,
  exerciseDiacritics,
  type PronounsLevel,
  pronounPool,
  randomConjugation,
  randomVerb,
} from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbPronounExercise = defineExercise(
  'recognition',
  'verbPronoun',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const { tense, pronoun } = randomConjugation(verb, profile, constraints)
    const conjugatedVerb = String(conjugate(verb, tense)[pronoun][0] ?? '')
    const explanation = resolveVerbExplanationLayers(verb, tense, pronoun)
    const word = exerciseDiacritics(conjugatedVerb)
    const options = buildOptions(word, pronoun, profile)
    const answer = options.indexOf(pronoun)

    return {
      word,
      spokenWord: conjugatedVerb,
      options: options.map((p) => ARABIC_PRONOUNS[p]),
      answer,
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
      dimensions: ['pronouns', 'forms', 'rootTypes'],
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { conjugated: true, weight: 4 },
)

function buildOptions(word: string, pronoun: PronounId, profile: DimensionProfile): readonly PronounId[] {
  // Exclude dual pronouns unless the user has reached that level
  const pronouns = pronounPool(Math.max(profile.pronouns, 2) as PronounsLevel)

  const readPronouns = readingsOf(word).map((reading) => reading.pronoun)
  const eligible = pronouns.filter((p) => !readPronouns.includes(p) && ARABIC_PRONOUNS[p] !== ARABIC_PRONOUNS[pronoun])

  const distractors = shuffle(eligible).slice(0, 3)
  return shuffle([pronoun, ...distractors])
}
