import { shuffle } from '@pacote/shuffle'
import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import type { PronounId } from '../../../paradigms/pronouns.ts'
import type { VerbTense } from '../../../paradigms/tense.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import {
  type DimensionProfile,
  exerciseDiacritics,
  normalizeExercisePronoun,
  randomPronoun,
  randomTense,
  randomVerb,
  type TensesLevel,
  tensePool,
} from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbTenseExercise = defineExercise(
  'recognition',
  'verbTense',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const tense = constraints?.tense ?? randomTense(verb, profile.tenses)
    const pronoun = normalizeExercisePronoun(
      verb,
      tense,
      constraints?.pronoun ?? randomPronoun(verb, tense, profile.pronouns),
    )
    const spokenWord = String(conjugate(verb, tense)[pronoun][0] ?? '')
    const explanation = resolveVerbExplanationLayers(verb, tense, pronoun)
    const [word, options] = buildOptions(verb, tense, pronoun, profile)
    const answer = options.indexOf(tense)

    return {
      dimensions: ['tenses', 'forms', 'rootTypes'],
      tenses: options,
      withVoice: profile.tenses >= 4,
      word,
      spokenWord,
      options,
      answer,
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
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
): [string, readonly VerbTense[]] {
  const word = exerciseDiacritics(String(conjugate(verb, tense)[pronoun][0] ?? ''))

  const readTenses = readingsOf(word)
    .filter((reading) => reading.pronoun != null)
    .map((reading) => reading.paradigm)
  const distractors = tensePool(Math.max(profile.tenses, 3) as TensesLevel).filter(
    (option) => !readTenses.includes(option),
  )

  return [word, shuffle([tense, ...shuffle(distractors).slice(0, 3)])]
}
