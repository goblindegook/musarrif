import { shuffle } from '@pacote/shuffle'
import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import { ALL_TENSES } from '../../../paradigms/tense'
import { applyDiacriticsPreference } from '../../../paradigms/tokens'
import { type DisplayVerb, FORMS } from '../../../paradigms/verbs'
import {
  type DimensionProfile,
  exerciseDiacritics,
  normalizeExercisePronoun,
  random,
  randomGeneratedVerb,
  randomPronoun,
  randomTense,
  randomVerb,
} from '../../dimensions'
import {
  randomizeOptions,
  readingsOf,
  singleLetterWordDistractor,
  weakAlternativeRootDistractor,
  wordSliceDistractor,
} from '../../distractors'
import { defineExercise } from '../../exercises'

export const conjugationVerbExercise = defineExercise(
  'recognition',
  'conjugationVerb',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const tense = constraints?.tense ?? randomTense(verb, profile.tenses)
    const pronoun = normalizeExercisePronoun(
      verb,
      tense,
      constraints?.pronoun ?? randomPronoun(verb, tense, profile.pronouns),
    )
    const spokenWord = String(conjugate(verb, tense)[pronoun][0])
    const word = exerciseDiacritics(spokenWord)
    const options = buildOptions(verb, word, profile)
    return {
      dimensions: ['tenses', 'pronouns', 'forms', 'rootTypes'],
      word,
      spokenWord,
      options,
      answer: options.indexOf(exerciseDiacritics(verb.lemma)),
      answerText: [verb.lemma],
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
      explanation: resolveVerbExplanationLayers(verb, tense, pronoun),
      inputModes: ['multiple-choice', 'keyboard', 'speech'],
    }
  },
  { conjugated: true },
)

function alternativeRoot({ root }: DisplayVerb): string {
  const generate = random([
    singleLetterWordDistractor(root.text),
    wordSliceDistractor(root.text, root.tokens.length),
    ...(root.tokens.some((letter) => letter.isWeak) ? [weakAlternativeRootDistractor(root.text)] : []),
  ])
  let alternative = generate()
  // Arabic roots do not begin with a doubled letter, and deriving from one stacks two shaddas.
  while (/^(.)\1/u.test(alternative)) alternative = generate()
  return alternative
}

function rotateLetters(word: string): string {
  const letters = wordSliceDistractor(word, applyDiacriticsPreference(word, 'none').length)()
  // Keep the displayed vowels when moving the base letters.
  let index = 0
  return word.replace(/\p{L}/gu, () => letters[index++])
}

function distractor(verb: DisplayVerb, word: string, changeCount: number): string {
  const changes = shuffle(['root', 'form', 'inflection', 'letters']).slice(0, changeCount)
  const root = changes.includes('root') ? alternativeRoot(verb) : verb.root.text
  const form = changes.includes('form') ? random(FORMS.filter((f) => f !== verb.form)) : verb.form
  const variant = root === verb.root.text && form === verb.form ? verb : randomGeneratedVerb(root, form)
  const lemma = exerciseDiacritics(variant.lemma)
  const inflected = changes.includes('inflection')
    ? random(
        Object.values(conjugate(variant, 'active.past'))
          .flat()
          .map((past) => exerciseDiacritics(past))
          .filter((past) => past !== lemma),
      )
    : lemma
  const candidate = changes.includes('letters')
    ? random([singleLetterWordDistractor(inflected), () => rotateLetters(inflected)])()
    : inflected
  // The analyser only indexes the lexicon, so verbs outside it are checked here. The prompt is never an option, so returning it draws again.
  return candidate === lemma && canProduce(variant, word) ? word : candidate
}

function canProduce(verb: DisplayVerb, word: string): boolean {
  return ALL_TENSES.some((tense) =>
    Object.values(conjugate(verb, tense))
      .flat()
      .some((form) => exerciseDiacritics(form) === word),
  )
}

function buildOptions(verb: DisplayVerb, word: string, profile: DimensionProfile): string[] {
  const excluded = [
    word,
    ...readingsOf(word)
      .filter((r) => r.pronoun)
      .map((r) => exerciseDiacritics(r.verb.lemma)),
  ]
  return randomizeOptions(
    exerciseDiacritics(verb.lemma),
    [() => distractor(verb, word, 3 - Number(profile.pronouns >= 2) - Number(profile.tenses >= 2))],
    (candidate) => excluded.includes(candidate),
  )
}
