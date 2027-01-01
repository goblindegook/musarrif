import { describe, expect, test } from 'vitest'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import { verbs } from '../../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { masdarVerbExercise } from './masdar-verb.ts'

describe('masdarVerbExercise', () => {
  test('returns kind "masdarVerb"', () =>
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('masdarVerb')
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('correct answer is a valid index into options', () =>
    forAnyRandomness(() => {
      const { options, answer } = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    }))

  test('all options are unique by visible label', () =>
    forAnyRandomness(() => {
      const exercise = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(new Set(exercise.options).size).toBe(exercise.options.length)
    }))

  test('answer points to a verb whose masdar matches the exercise word', () =>
    forAnyRandomness(() => {
      const exercise = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      const answerLabel = exercise.options[exercise.answer]

      const matches = verbs.filter((verb) => exerciseDiacritics(verb.lemma) === answerLabel)

      expect(
        matches.some((verb) => deriveMasdar(verb).some((masdar) => exerciseDiacritics(masdar) === exercise.word)),
      ).toBe(true)
    }))

  test('attaches masdar explanation layers', () =>
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(MAX_LEVELS).explanation).toMatchObject({
        category: 'nominal',
        nominal: 'masdar',
      })
    }))

  test('leaves out other verbs that share the shown masdar', () =>
    forAnyRandomness(
      () => {
        const { word, options, answer } = masdarVerbExercise.generate(MAX_LEVELS, { rootType: 'defective', form: 1 })
        const correct = readingsOf(word)
          .filter((reading) => reading.paradigm === 'masdar')
          .map((reading) => exerciseDiacritics(reading.verb.lemma))
        expect(options.filter((option) => correct.includes(option))).toEqual([options[answer]])
      },
      [0, 1],
      500,
    ))
})

describe('masdarVerbExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/^recognition:masdar:[a-z]+:\d+$/)
    }))
})
