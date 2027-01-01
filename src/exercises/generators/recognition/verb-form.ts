import { shuffle } from '@pacote/shuffle'
import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import { formatFormLabel, formsForRoot, getVerb } from '../../../paradigms/verbs.ts'
import {
  exerciseDiacritics,
  normalizeExercisePronoun,
  randomPronoun,
  randomTense,
  randomVerb,
} from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbFormExercise = defineExercise(
  'recognition',
  'verbForm',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const tense = constraints?.tense ?? randomTense(verb, profile.tenses)
    const pronoun = normalizeExercisePronoun(
      verb,
      tense,
      constraints?.pronoun ?? (profile.pronouns === 0 ? '3ms' : randomPronoun(verb, tense, profile.pronouns)),
    )
    const conjugatedVerb = String(conjugate(verb, tense)[pronoun][0] ?? '')
    const word = exerciseDiacritics(conjugatedVerb)
    const explanation = resolveVerbExplanationLayers(verb, tense, pronoun)

    const readForms = readingsOf(word)
      .filter((reading) => reading.pronoun != null)
      .map((reading) => reading.verb.form)
    // Built verbs outside the dataset are invisible to the analyser, so they are still conjugated and compared.
    const eligibleForms = formsForRoot(verb.root.text).filter(
      (f) =>
        !readForms.includes(f) &&
        exerciseDiacritics(
          String(
            conjugate(f === 1 ? getVerb(verb.root.text, 1, 'a-a') : getVerb(verb.root.text, f), tense)[pronoun][0] ??
              '',
          ),
        ) !== word,
    )

    const distractors = shuffle(eligibleForms).slice(0, 3)
    const options = [verb.form, ...distractors].sort((a, b) => a - b)
    const answer = options.indexOf(verb.form)

    return {
      dimensions: ['forms', 'rootTypes'],
      word,
      spokenWord: conjugatedVerb,
      options: options.map((form) => formatFormLabel(form, verb.root.text)),
      answer,
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
      explanation,
      inputModes: ['multiple-choice'],
    }
  },
  { conjugated: true, weight: 2 },
)
