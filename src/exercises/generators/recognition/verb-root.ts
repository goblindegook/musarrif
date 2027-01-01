import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import { normalizeHamza, tokenize } from '../../../paradigms/tokens.ts'
import {
  exerciseDiacritics,
  normalizeExercisePronoun,
  randomPronoun,
  randomTense,
  randomVerb,
} from '../../dimensions.ts'
import {
  mixedWordDistractor,
  randomizeOptions,
  readingsOf,
  singleLetterWordDistractor,
  weakAlternativeRootDistractor,
  wordSliceDistractor,
} from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbRootExercise = defineExercise(
  'recognition',
  'verbRoot',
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

    const word = exerciseDiacritics(conjugatedVerb)
    const options = buildOptions(verb.root.text, word)

    return {
      dimensions: ['forms', 'rootTypes'],
      word,
      spokenWord: conjugatedVerb,
      options: options.map((option) => Array.from(option).join(' ')),
      answer: options.indexOf(verb.root.text),
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { conjugated: true, weight: 2 },
)

function buildOptions(answer: string, word: string): readonly string[] {
  const generators = [
    singleLetterWordDistractor(answer),
    wordSliceDistractor(word, answer.length),
    mixedWordDistractor(word, answer.length),
    tokenize(answer).some((t) => t.isWeak) ? weakAlternativeRootDistractor(answer) : null,
  ].filter((generator) => generator != null)

  const verbRoots = readingsOf(word)
    .filter((reading) => reading.pronoun != null)
    .map((reading) => normalizeHamza(reading.verb.root.text))

  return randomizeOptions(answer, generators, (candidate) => verbRoots.includes(candidate), [normalizeHamza])
}
