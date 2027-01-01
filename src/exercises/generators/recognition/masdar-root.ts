import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import type { Verb } from '../../../paradigms/verbs.ts'
import { random, randomNominalVerb } from '../../dimensions.ts'
import { randomizeOptions, readingsOf, rootDistractors } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const masdarRootExercise = defineExercise(
  'recognition',
  'masdarRoot',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const masdar = String(random(deriveMasdar(verb)))
    const { options, answer } = buildOptions(verb, masdar)
    const explanation = resolveNominalExplanationLayers(verb, 'masdar', masdar)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      spokenWord: masdar,
      options: options.map((option) => Array.from(option).join(' ')),
      answer,
      card: { root: verb.root.text, form: verb.form },
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { minNominals: 2 },
)

function buildOptions(verb: Verb, masdar: string) {
  const masdarRoots = readingsOf(masdar)
    .filter((reading) => reading.paradigm === 'masdar')
    .map((reading) => reading.verb.root.text)

  return randomizeOptions(verb.root.text, rootDistractors(verb, masdar), masdarRoots, [normalizeHamza])
}
