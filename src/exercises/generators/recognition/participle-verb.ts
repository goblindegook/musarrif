import { resolveNominalExplanationLayers } from '../../../paradigms/explanation.ts'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../../paradigms/nominal/participle.ts'
import type { DisplayVerb } from '../../../paradigms/verbs.ts'
import { exerciseDiacritics, random, randomGeneratedVerb, randomNominalVerb } from '../../dimensions.ts'
import {
  randomizeOptions,
  readingsOf,
  singleLetterWordDistractor,
  weakAlternativeRootDistractor,
} from '../../distractors.ts'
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
  const answer = exerciseDiacritics(verb.lemma)

  const generators = [
    sameRootDifferentFormDistractor(verb),
    singleLetterDistractor(verb),
    verb.root.tokens.some((t) => t.isWeak) ? weakAlternativeDistractor(verb) : null,
    mediumDifferentFormSingleLetterDistractor(verb),
  ].filter((generator) => generator != null)

  const participleVerbs = readingsOf(word)
    .filter((reading) => reading.paradigm === `${kind}.participle`)
    .map((reading) => exerciseDiacritics(reading.verb.lemma))

  return randomizeOptions(answer, generators, (candidate) => participleVerbs.includes(candidate))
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
