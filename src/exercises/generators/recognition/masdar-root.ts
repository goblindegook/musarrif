import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import type { Verb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomNominalVerb } from '../../dimensions.ts'
import {
  mixedWordDistractor,
  randomizeOptions,
  readingsOf,
  singleLetterWordDistractor,
  weakAlternativeRootDistractor,
  wordSliceDistractor,
} from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const masdarRootExercise = defineExercise(
  'recognition',
  'masdarRoot',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const masdar = random(deriveMasdar(verb))
    const word = exerciseDiacritics(masdar)
    const options = buildOptions(verb, word)
    const answer = options.indexOf(verb.root.text)
    const explanation = resolveNominalExplanationLayers(verb, 'masdar', word)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      word,
      spokenWord: String(masdar),
      options: options.map((option) => Array.from(option).join(' ')),
      answer,
      card: { root: verb.root.text, form: verb.form },
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { minNominals: 2 },
)

function buildOptions(verb: Verb, word: string): readonly string[] {
  const generators = [
    singleLetterWordDistractor(verb.root.text),
    wordSliceDistractor(word, verb.root.tokens.length),
    mixedWordDistractor(word, verb.root.tokens.length),
    Array.from(verb.root.tokens).some((t) => t.isWeak) ? weakAlternativeRootDistractor(verb.root.text) : null,
  ].filter((generator) => generator != null)

  const masdarRoots = readingsOf(word)
    .filter((reading) => reading.paradigm === 'masdar')
    .map((reading) => normalizeHamza(reading.verb.root.text))

  return randomizeOptions(verb.root.text, generators, (candidate) => masdarRoots.includes(candidate), [normalizeHamza])
}
