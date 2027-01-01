import { describe, expect, test } from 'vitest'
import { formatFormLabel } from '../../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { verbFormExercise } from './verb-form.ts'

const FORM_LABEL_ORDER = [
  'I',
  'Iq',
  'II',
  'IIq',
  'III',
  'IIIq',
  'IV',
  'IVq',
  'V',
  'Vq',
  'VI',
  'VIq',
  'VII',
  'VIIq',
  'VIII',
  'VIIIq',
  'IX',
  'IXq',
  'X',
  'Xq',
]

describe('generateFormExercise', () => {
  test('returns kind "form"', () =>
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('verbForm')
    }))

  test('returns a non-empty Arabic word', () =>
    forAnyRandomness(() => {
      const { word } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(word.length).toBeGreaterThan(0)
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('options are Roman numerals sorted in ascending form order', () =>
    forAnyRandomness(() => {
      const { options } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      const optionOrder = options.map((option) => FORM_LABEL_ORDER.indexOf(option))
      expect(optionOrder).toEqual([...optionOrder].sort((a, b) => a - b))
    }))

  test('correctAnswer is a valid index into options', () =>
    forAnyRandomness(() => {
      const { options, answer: correctAnswer } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(correctAnswer).toBeGreaterThanOrEqual(0)
      expect(correctAnswer).toBeLessThan(options.length)
    }))

  test('options[correctAnswer] matches the verb form', () =>
    forAnyRandomness(() => {
      const { options, answer: correctAnswer, word } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(options[correctAnswer]).toMatch(/^(I|II|III|IV|V|VI|VII|VIII|IX|X)q?$/)
      expect(word.length).toBeGreaterThan(0)
    }))

  test('all options are unique', () =>
    forAnyRandomness(() => {
      const { options } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    }))
})

describe('formExercise difficulty', () => {
  test('word uses the exercise diacritics display', () =>
    forAnyRandomness(() => {
      const { word, spokenWord } = verbFormExercise.generate(MAX_LEVELS)
      expect(word).toBe(exerciseDiacritics(spokenWord))
    }))

  test('pronouns:0 asks for the 3ms', () =>
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/:3ms$/)
    }))
})

describe('verbFormExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(
        /^recognition:verb:[a-z]+:\d+:[\w.]+:\w+$/,
      )
    }))

  test('includes the explanation for the constrained card', () =>
    forAnyRandomness(() => {
      const { explanation, spokenWord } = verbFormExercise.generate(MAX_LEVELS, {
        form: 10,
        rootType: 'sound',
        tense: 'active.past',
        pronoun: '3ms',
      })
      expect(explanation).toMatchObject({
        paradigmForm: 10,
        form: '10',
        arabic: spokenWord,
        rootType: ['sound'],
        tense: 'active.past',
        pronoun: '3ms',
      })
    }))

  test('leaves out forms that read the same in another tense or pronoun', () =>
    forAnyRandomness(() => {
      const { word, options, answer } = verbFormExercise.generate(MAX_LEVELS, {
        rootType: 'hollow',
        form: 1,
        tense: 'active.present.subjunctive',
        pronoun: '1s',
      })
      const correct = readingsOf(word)
        .filter((reading) => reading.pronoun != null)
        .map((reading) => formatFormLabel(reading.verb.form, reading.verb.root.text))
      expect(options.filter((option) => correct.includes(option))).toEqual([options[answer]])
    }))
})
