import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { randomNominalVerb, randomParticiple } from '../../dimensions.ts'
import { lemmaDistractors, randomizeOptions, readingsOf } from '../../distractors.ts'
import { defineExercise, type Participle } from '../../exercises.ts'

export const participleVerbExercise = defineExercise(
  'recognition',
  'participleVerb',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const { kind, participle } = randomParticiple(verb)
    const { options, answer } = buildOptions(verb, participle, kind)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      spokenWord: participle,
      options,
      answer,
      answerText: [String(verb.lemma)],
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(verb, `${kind}Participle`, participle),
      inputModes: ['multiple-choice', 'keyboard', 'speech'],
    }
  },
  { minNominals: 1 },
)

function buildOptions(verb: DisplayVerb, participle: string, kind: Participle) {
  const participleVerbs = readingsOf(participle)
    .filter((reading) => reading.paradigm === `${kind}.participle`)
    .map((reading) => reading.verb.lemma)

  return randomizeOptions(verb.lemma, lemmaDistractors(verb), participleVerbs)
}
