import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import type { Verb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, randomNominalVerb, randomParticiple } from '../../dimensions.ts'
import { randomizeOptions, readingsOf, rootDistractors } from '../../distractors.ts'
import { defineExercise, type Participle } from '../../exercises.ts'

export const participleRootExercise = defineExercise(
  'recognition',
  'participleRoot',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const { kind, participle } = randomParticiple(verb)
    const options = buildOptions(verb, exerciseDiacritics(participle), kind)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      word: exerciseDiacritics(participle),
      spokenWord: participle,
      options: options.map((option) => Array.from(option).join(' ')),
      answer: options.indexOf(verb.root.text),
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(verb, `${kind}Participle`, participle),
      inputModes: ['multiple-choice'],
    }
  },
  { minNominals: 1 },
)

function buildOptions(verb: Verb, word: string, kind: Participle): readonly string[] {
  const participleRoots = readingsOf(word)
    .filter((reading) => reading.paradigm === `${kind}.participle`)
    .map((reading) => normalizeHamza(reading.verb.root.text))

  return randomizeOptions(
    verb.root.text,
    rootDistractors(verb, word),
    (candidate) => participleRoots.includes(candidate),
    [normalizeHamza],
  )
}
