import { shuffle } from '@pacote/shuffle'
import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import { formatFormLabel, formsForRoot, getVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomNominalVerb } from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const masdarFormExercise = defineExercise(
  'recognition',
  'masdarForm',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const masdar = String(random(deriveMasdar(verb)))
    const word = exerciseDiacritics(masdar)

    const readForms = readingsOf(word)
      .filter((reading) => reading.paradigm === 'masdar')
      .map((reading) => reading.verb.form)
    // Built verbs outside the dataset are invisible to the analyser, so their masdars are still derived and compared.
    const eligibleForms = formsForRoot(verb.root.text).filter((form) => {
      if (readForms.includes(form)) return false
      const alternative = form === 1 ? getVerb(verb.root.text, 1, 'a-a') : getVerb(verb.root.text, form)
      return !deriveMasdar(alternative).some((masdar) => exerciseDiacritics(masdar) === word)
    })

    const distractors = shuffle(eligibleForms).slice(0, 3)
    const options = [verb.form, ...distractors].sort((a, b) => a - b)
    const answer = options.indexOf(verb.form)
    const explanation = resolveNominalExplanationLayers(verb, 'masdar', word)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      word,
      spokenWord: masdar,
      options: options.map((form) => formatFormLabel(form, verb.root.text)),
      answer,
      card: { root: verb.root.text, form: verb.form },
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { minNominals: 2 },
)
