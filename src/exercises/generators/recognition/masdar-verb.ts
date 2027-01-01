import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { random, randomNominalVerb } from '../../dimensions.ts'
import { lemmaDistractors, randomizeOptions, readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const masdarVerbExercise = defineExercise(
  'recognition',
  'masdarVerb',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const masdar = String(random(deriveMasdar(verb)))
    const { options, answer } = buildOptions(verb, masdar)
    const explanation = resolveNominalExplanationLayers(verb, 'masdar', masdar)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      spokenWord: masdar,
      options,
      answer,
      answerText: [String(verb.lemma)],
      card: { root: verb.root.text, form: verb.form },
      explanation,
      inputModes: ['multiple-choice', 'keyboard', 'speech'],
    }
  },
  { minNominals: 2 },
)

function buildOptions(verb: DisplayVerb, masdar: string) {
  const masdarVerbs = readingsOf(masdar)
    .filter((reading) => reading.paradigm === 'masdar')
    .map((reading) => reading.verb.lemma)

  return randomizeOptions(verb.lemma, lemmaDistractors(verb), masdarVerbs)
}
