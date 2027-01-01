import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomNominalVerb } from '../../dimensions.ts'
import { lemmaDistractors, randomizeOptions, readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const masdarVerbExercise = defineExercise(
  'recognition',
  'masdarVerb',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const masdar = random(deriveMasdar(verb))
    const word = exerciseDiacritics(String(masdar))
    const options = buildOptions(verb, word)
    const answerLabel = exerciseDiacritics(verb.lemma)
    const answer = options.indexOf(answerLabel)
    const explanation = resolveNominalExplanationLayers(verb, 'masdar', word)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      word,
      spokenWord: String(masdar),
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

function buildOptions(verb: DisplayVerb, word: string): readonly string[] {
  const masdarVerbs = readingsOf(word)
    .filter((reading) => reading.paradigm === 'masdar')
    .map((reading) => exerciseDiacritics(reading.verb.lemma))

  return randomizeOptions(exerciseDiacritics(verb.lemma), lemmaDistractors(verb), (candidate) =>
    masdarVerbs.includes(candidate),
  )
}
