import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import type { Verb } from '../../../paradigms/verbs.ts'
import { randomNominalVerb, randomParticiple } from '../../dimensions.ts'
import { randomizeOptions, readingsOf, rootDistractors } from '../../distractors.ts'
import { defineExercise, type Participle } from '../../exercises.ts'

export const participleRootExercise = defineExercise(
  'recognition',
  'participleRoot',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const { kind, participle } = randomParticiple(verb)
    const { options, answer } = buildOptions(verb, participle, kind)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      spokenWord: participle,
      options: options.map((option) => Array.from(option).join(' ')),
      answer,
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(verb, `${kind}Participle`, participle),
      inputModes: ['multiple-choice'],
    }
  },
  { minNominals: 1 },
)

function buildOptions(verb: Verb, participle: string, kind: Participle) {
  const participleRoots = readingsOf(participle)
    .filter((reading) => reading.paradigm === `${kind}.participle`)
    .map((reading) => reading.verb.root.text)

  return randomizeOptions(verb.root.text, rootDistractors(verb, participle), participleRoots, [normalizeHamza])
}
