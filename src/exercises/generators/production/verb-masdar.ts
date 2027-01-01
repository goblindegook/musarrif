import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomGeneratedVerb, randomNominalVerb } from '../../dimensions.ts'
import { randomizeOptions, singleLetterWordDistractor, weakAlternativeRootDistractor } from '../../distractors.ts'
import { defineExercise } from '../../exercises.ts'

export const verbMasdarExercise = defineExercise(
  'production',
  'verbMasdar',
  (profile, constraints) => {
    const verb = randomNominalVerb(profile, constraints)
    const rawMasdars = deriveMasdar(verb)
    const masdar = String(random(rawMasdars))
    const stopList = rawMasdars.map((m) => exerciseDiacritics(m))
    const answer = exerciseDiacritics(masdar)
    const word = exerciseDiacritics(verb.lemma)
    const options = buildOptions(verb, answer, stopList)
    const answerIndex = options.indexOf(answer)
    const explanation = resolveNominalExplanationLayers(verb, 'masdar', answer)

    return {
      dimensions: ['nominals', 'forms', 'rootTypes'],
      word,
      spokenWord: verb.lemma,
      options,
      answer: answerIndex,
      answerText: [masdar],
      card: { root: verb.root.text, form: verb.form },
      explanation,
      inputModes: verb.form !== 1 ? ['multiple-choice', 'keyboard', 'speech'] : ['multiple-choice'],
    }
  },
  { minNominals: 2 },
)

function buildOptions(verb: DisplayVerb, answer: string, stopList: readonly string[]): readonly string[] {
  const generators = [
    formDistractor(verb),
    rootDistractor(verb),
    Array.from(verb.root.tokens).some((t) => t.isWeak) ? weakRootDistractor(verb) : null,
    singleLetterWordDistractor(answer),
  ].filter((g) => g != null)

  return randomizeOptions(answer, generators, (candidate) => stopList.includes(candidate))
}

function formDistractor(verb: DisplayVerb): () => string {
  return () => {
    const candidate = randomGeneratedVerb(verb.root.text)
    return exerciseDiacritics(String(random(deriveMasdar(candidate))))
  }
}

function rootDistractor(verb: DisplayVerb): () => string {
  const rootGenerator = singleLetterWordDistractor(verb.root.text)

  return () => {
    const candidate = randomGeneratedVerb(rootGenerator(), verb.form)
    return exerciseDiacritics(String(random(deriveMasdar(candidate))))
  }
}

function weakRootDistractor(verb: DisplayVerb): () => string {
  const rootGenerator = weakAlternativeRootDistractor(verb.root.text)

  return () => {
    const candidate = randomGeneratedVerb(rootGenerator(), verb.form)
    return exerciseDiacritics(String(random(deriveMasdar(candidate))))
  }
}
