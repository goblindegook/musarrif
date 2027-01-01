import { describe, expect, test } from 'vitest'
import { deriveMasdar } from '../../../paradigms/nominal/masdar.ts'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import { verbs } from '../../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { masdarRootExercise } from './masdar-root.ts'

describe('masdarRootExercise', () => {
  test('returns kind "masdarRoot"', () =>
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('masdarRoot')
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('returns unique options', () =>
    forAnyRandomness(() => {
      const { options } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    }))

  test('correct answer is a valid index', () =>
    forAnyRandomness(() => {
      const { options, answer } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    }))

  test('correct option matches an existing root with letters separated by spaces', () =>
    forAnyRandomness(() => {
      const { options, answer } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const correctRoot = options[answer].split(' ').join('')
      expect(verbs.map((verb) => verb.root.text)).toContain(correctRoot)
    }))

  test("word is one of the selected verb's masdars", () =>
    forAnyRandomness(() => {
      const exercise = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const selectedRoot = exercise.options[exercise.answer].split(' ').join('')
      const matchingVerbs = verbs.filter((verb) => verb.root.text === selectedRoot)

      expect(matchingVerbs.flatMap((verb) => deriveMasdar(verb).map(exerciseDiacritics))).toContain(exercise.word)
    }))

  test('includes exactly three wrong options and all differ from the correct root', () =>
    forAnyRandomness(() => {
      const { options, answer } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const wrongOptions = options.filter((_, index) => index !== answer)

      expect(wrongOptions).toHaveLength(3)
      expect(wrongOptions.every((option) => option !== options[answer])).toBe(true)
    }))

  test('attaches masdar explanation layers', () =>
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(MAX_LEVELS).explanation).toMatchObject({
        category: 'nominal',
        nominal: 'masdar',
      })
    }))

  test('leaves out other roots whose masdar reads the same', () =>
    forAnyRandomness(
      () => {
        const { word, options, answer } = masdarRootExercise.generate(MAX_LEVELS, { rootType: 'hollow', form: 7 })
        const correct = readingsOf(word)
          .filter((reading) => reading.paradigm === 'masdar')
          .map((reading) => Array.from(normalizeHamza(reading.verb.root.text)).join(' '))
        expect(options.filter((option) => correct.includes(option))).toEqual([options[answer]])
      },
      [0, 1],
      100,
    ))
})

describe('masdarRootExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/^recognition:masdar:[a-z]+:\d+$/)
    }))
})
