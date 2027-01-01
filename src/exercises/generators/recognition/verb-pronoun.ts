import { shuffle } from '@pacote/shuffle'
import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import { ARABIC_PRONOUNS, type PronounId } from '../../../paradigms/pronouns.ts'
import type { VerbTense } from '../../../paradigms/tense.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import {
  type DimensionProfile,
  exerciseDiacritics,
  normalizeExercisePronoun,
  type PronounsLevel,
  pronounPool,
  randomPronoun,
  randomTense,
  randomVerb,
} from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbPronounExercise = defineExercise(
  'recognition',
  'verbPronoun',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const tense = constraints?.tense ?? randomTense(verb, profile.tenses)
    const pronoun = normalizeExercisePronoun(
      verb,
      tense,
      constraints?.pronoun ?? randomPronoun(verb, tense, profile.pronouns),
    )
    const conjugatedVerb = String(conjugate(verb, tense)[pronoun][0] ?? '')
    const explanation = resolveVerbExplanationLayers(verb, tense, pronoun)
    const [word, options] = buildOptions(verb, tense, pronoun, profile)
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

function buildOptions(
  verb: DisplayVerb,
  tense: VerbTense,
  pronoun: PronounId,
  profile: DimensionProfile,
): [string, readonly PronounId[]] {
  const conjugated = conjugate(verb, tense)
  const word = exerciseDiacritics(String(conjugated[pronoun][0] ?? ''))

  // Exclude dual pronouns unless the user has reached that level
  const pronouns = pronounPool(Math.max(profile.pronouns, 2) as PronounsLevel)

  const readPronouns = readingsOf(word).map((reading) => reading.pronoun)
  const eligible = pronouns.filter((p) => !readPronouns.includes(p) && ARABIC_PRONOUNS[p] !== ARABIC_PRONOUNS[pronoun])

  const distractors = shuffle(eligible).slice(0, 3)
  const options = shuffle([pronoun, ...distractors])

  return [word, options]
}
