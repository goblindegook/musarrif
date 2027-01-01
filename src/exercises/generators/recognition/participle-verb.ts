import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../../paradigms/nominal/participle.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomNominalVerb } from '../../dimensions.ts'
import { lemmaDistractors, randomizeOptions, readingsOf } from '../../distractors.ts'
import { defineExercise, type Participle } from '../../exercises.ts'

export const participleVerbExercise = defineExercise(
  'recognition',
  'participleVerb',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const active = String(deriveActiveParticiple(verb))
    const passive = String(derivePassiveParticiple(verb))
    const kind: Participle = passive ? random(['active', 'passive']) : 'active'
    const participle = kind === 'active' ? active : passive
    const options = buildOptions(verb, exerciseDiacritics(participle), kind)
    const answerLabel = exerciseDiacritics(verb.lemma)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      participle: kind,
      word: exerciseDiacritics(participle),
      spokenWord: participle,
      options,
      answer: options.indexOf(answerLabel),
      answerText: [String(verb.lemma)],
      card: { root: verb.root.text, form: verb.form },
      explanation: resolveNominalExplanationLayers(
        verb,
        kind === 'active' ? 'activeParticiple' : 'passiveParticiple',
        participle,
      ),
      inputModes: ['multiple-choice', 'keyboard', 'speech'],
    }
  },
  { minNominals: 1 },
)

function buildOptions(verb: DisplayVerb, word: string, kind: Participle): readonly string[] {
  const participleVerbs = readingsOf(word)
    .filter((reading) => reading.paradigm === `${kind}.participle`)
    .map((reading) => exerciseDiacritics(reading.verb.lemma))

  return randomizeOptions(exerciseDiacritics(verb.lemma), lemmaDistractors(verb), (candidate) =>
    participleVerbs.includes(candidate),
  )
}
