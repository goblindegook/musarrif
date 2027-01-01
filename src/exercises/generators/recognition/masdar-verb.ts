import { resolveNominalExplanationLayers } from '../../../paradigms/explanation'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomGeneratedVerb, randomNominalVerb } from '../../dimensions.ts'
import {
  randomizeOptions,
  readingsOf,
  singleLetterWordDistractor,
  weakAlternativeRootDistractor,
} from '../../distractors.ts'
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
  const answer = exerciseDiacritics(verb.lemma)

  const generators = [
    sameRootDifferentFormDistractor(verb),
    singleLetterDistractor(verb),
    verb.root.tokens.some((t) => t.isWeak) ? weakAlternativeDistractor(verb) : null,
    mediumDifferentFormSingleLetterDistractor(verb),
  ].filter((generator) => generator != null)

  const masdarVerbs = readingsOf(word)
    .filter((reading) => reading.paradigm === 'masdar')
    .map((reading) => exerciseDiacritics(reading.verb.lemma))

  return randomizeOptions(answer, generators, (candidate) => masdarVerbs.includes(candidate))
}

function sameRootDifferentFormDistractor(verb: DisplayVerb): () => string {
  return () => {
    const candidate = randomGeneratedVerb(verb.root.text)
    return exerciseDiacritics(candidate.lemma)
  }
}

function weakAlternativeDistractor(verb: DisplayVerb): () => string {
  const rootGenerator = weakAlternativeRootDistractor(verb.root.text)

  return () => {
    const candidate = randomGeneratedVerb(rootGenerator(), verb.form)
    return exerciseDiacritics(candidate.lemma)
  }
}

function singleLetterDistractor(verb: DisplayVerb): () => string {
  const rootGenerator = singleLetterWordDistractor(verb.root.text)

  return () => {
    const candidate = randomGeneratedVerb(rootGenerator(), verb.form)
    return exerciseDiacritics(candidate.lemma)
  }
}

function mediumDifferentFormSingleLetterDistractor(verb: DisplayVerb): () => string {
  const rootGenerator = singleLetterWordDistractor(verb.root.text)

  return () => {
    const candidate = randomGeneratedVerb(rootGenerator())
    return exerciseDiacritics(candidate.lemma)
  }
}
