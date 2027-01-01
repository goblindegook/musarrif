import { describe, expect, test } from 'vitest'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../../paradigms/nominal/participle.ts'
import { normalizeHamza } from '../../../paradigms/tokens.ts'
import { verbs } from '../../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { type DimensionProfile, exerciseDiacritics, MAX_LEVELS } from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { participleRootExercise } from './participle-root.ts'

describe('participleRootExercise', () => {
  test('returns kind "participleRoot"', () =>
    forAnyRandomness(() => {
      expect(participleRootExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('participleRoot')
    }))

  test('attaches nominal explanation layers for the selected participle type', () =>
    forAnyRandomness(() => {
      const exercise = participleRootExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(exercise.explanation).toMatchObject({ category: 'nominal', nominal: /Participle/ })
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(participleRootExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('returns unique options', () =>
    forAnyRandomness(() => {
      const { options } = participleRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    }))

  test('correct answer is a valid index', () =>
    forAnyRandomness(() => {
      const { options, answer } = participleRootExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    }))

  test('correct option matches an existing root with letters separated by spaces', () =>
    forAnyRandomness(() => {
      const { options, answer } = participleRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const correctRoot = options[answer].split(' ').join('')
      expect(verbs.map((verb) => verb.root.text)).toContain(correctRoot)
    }))

  test('prompt type matches the shown participle word in easy difficulty', () =>
    forAnyRandomness(() => {
      const easyProfile: DimensionProfile = INITIAL_DIMENSION_PROFILE
      const exercise = participleRootExercise.generate(easyProfile)
      const selectedRoot = exercise.options[exercise.answer].split(' ').join('')
      const matchingVerbs = verbs.filter((verb) => verb.root.text === selectedRoot)
      const matchesActive = matchingVerbs.some(
        (verb) => exerciseDiacritics(deriveActiveParticiple(verb)) === exercise.word,
      )
      const matchesPassive = matchingVerbs.some(
        (verb) => exerciseDiacritics(derivePassiveParticiple(verb)) === exercise.word,
      )

      expect(
        (exercise.participle === 'active' && matchesActive) || (exercise.participle === 'passive' && matchesPassive),
      ).toBe(true)
    }))

  test('includes exactly three wrong options and all differ from the correct root', () =>
    forAnyRandomness(() => {
      const { options, answer } = participleRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const wrongOptions = options.filter((_, index) => index !== answer)

      expect(wrongOptions).toHaveLength(3)
      expect(wrongOptions.every((option) => option !== options[answer])).toBe(true)
    }))

  test('leaves out other roots whose participle reads the same', () =>
    forAnyRandomness(
      () => {
        const { word, options, answer, participle } = participleRootExercise.generate(MAX_LEVELS, {
          rootType: 'defective',
          form: 1,
        })
        const correct = readingsOf(word)
          .filter((reading) => reading.paradigm === `${participle}.participle`)
          .map((reading) => Array.from(normalizeHamza(reading.verb.root.text)).join(' '))
        expect(options.filter((option) => correct.includes(option))).toEqual([options[answer]])
      },
      [0, 1],
      100,
    ))
})

describe('participleRootExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      expect(participleRootExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(
        /^recognition:participle:[a-z]+:\d+$/,
      )
    }))
})
