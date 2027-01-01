import { describe, expect, test } from 'vitest'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import { verbs } from '../../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions.ts'
import { verbMasdarExercise } from './verb-masdar.ts'

describe('verbMasdarExercise', () => {
  test('returns kind "verbMasdar"', () =>
    forAnyRandomness(() => {
      expect(verbMasdarExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('verbMasdar')
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(verbMasdarExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('correct answer is a valid index into options', () =>
    forAnyRandomness(() => {
      const { options, answer } = verbMasdarExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    }))

  test('all options are unique by visible label', () =>
    forAnyRandomness(() => {
      const exercise = verbMasdarExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(new Set(exercise.options).size).toBe(exercise.options.length)
    }))

  test('answer is a masdar of the shown verb', () =>
    forAnyRandomness(() => {
      const exercise = verbMasdarExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(
        verbs
          .filter((verb) => exerciseDiacritics(verb.lemma) === exercise.word)
          .some((verb) =>
            deriveMasdar(verb).some((masdar) => exerciseDiacritics(masdar) === exercise.options[exercise.answer]),
          ),
      ).toBe(true)
    }))

  test('attaches masdar explanation layers', () =>
    forAnyRandomness(() => {
      expect(verbMasdarExercise.generate(MAX_LEVELS).explanation).toMatchObject({
        category: 'nominal',
        nominal: 'masdar',
      })
    }))
})

describe('verbMasdarExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      expect(verbMasdarExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/^production:masdar:[a-z]+:\d+$/)
    }))
})
