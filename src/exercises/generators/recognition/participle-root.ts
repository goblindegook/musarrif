import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../../paradigms/nominal/participle.ts'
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
import { defineExercise, type Participle } from '../../exercises.ts'

export const participleRootExercise = defineExercise(
  'recognition',
  'participleRoot',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const active = String(deriveActiveParticiple(verb))
    const passive = String(derivePassiveParticiple(verb))
    const kind: Participle = passive ? random(['active', 'passive']) : 'active'
    const participle = kind === 'active' ? active : passive
    const options = buildOptions(verb, exerciseDiacritics(participle), kind)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      word: exerciseDiacritics(participle),
      spokenWord: participle,
      options: options.map((option) => Array.from(option).join(' ')),
      answer: options.indexOf(verb.root.text),
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(
        verb,
        kind === 'active' ? 'activeParticiple' : 'passiveParticiple',
        participle,
      ),
      inputModes: ['multiple-choice'],
    }
  },
  { minNominals: 1 },
)

function buildOptions(verb: Verb, word: string, kind: Participle): readonly string[] {
  const generators = [
    singleLetterWordDistractor(verb.root.text),
    wordSliceDistractor(word, verb.root.tokens.length),
    mixedWordDistractor(word, verb.root.tokens.length),
    verb.root.tokens.some((t) => t.isWeak) ? weakAlternativeRootDistractor(verb.root.text) : null,
  ].filter((generator) => generator != null)

  const participleRoots = readingsOf(word)
    .filter((reading) => reading.paradigm === `${kind}.participle`)
    .map((reading) => normalizeHamza(reading.verb.root.text))

  return randomizeOptions(verb.root.text, generators, (candidate) => participleRoots.includes(candidate), [
    normalizeHamza,
  ])
}
