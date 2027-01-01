import { describe, expect, test } from 'vitest'
import { ARABIC_PRONOUNS } from '../../../paradigms/pronouns.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions.ts'
import { readingsOf } from '../../distractors.ts'
import { verbPronounExercise } from './verb-pronoun.ts'

const DUAL_OPTIONS = new Set(['أَنْتُمَا', 'هُمَا'])

describe('verbPronounExercise', () => {
  test('returns kind "verbPronoun"', () =>
    forAnyRandomness(() => {
      expect(verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('verbPronoun')
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('all options are unique', () =>
    forAnyRandomness(() => {
      const { options } = verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    }))

  test('answer is a valid index', () =>
    forAnyRandomness(() => {
      const { options, answer } = verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    }))

  test('word is non-empty', () =>
    forAnyRandomness(() => {
      expect(verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE).word.length).toBeGreaterThan(0)
    }))

  test('options are Arabic pronouns', () =>
    forAnyRandomness(() => {
      const { options } = verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(options.every((o) => Object.values(ARABIC_PRONOUNS).includes(o))).toBe(true)
    }))
})

describe('verbPronounExercise difficulty', () => {
  test('word uses the exercise diacritics display', () =>
    forAnyRandomness(() => {
      const { word, spokenWord } = verbPronounExercise.generate(MAX_LEVELS)
      expect(word).toBe(exerciseDiacritics(spokenWord))
    }))

  test('pronouns:0: options never include dual pronouns', () =>
    forAnyRandomness(() => {
      const { options } = verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(options.some((o) => DUAL_OPTIONS.has(o))).toBe(false)
    }))

  test('pronouns:0: correct answer is هُوَ', () =>
    forAnyRandomness(() => {
      const { options, answer } = verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(options[answer]).toBe('هُوَ')
    }))

  test('pronouns:1: correct answer is a singular pronoun', () =>
    forAnyRandomness(() => {
      const { options, answer } = verbPronounExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns: 1 })
      expect(['هُوَ', 'هِيَ', 'أَنَا', 'أَنْتَ', 'أَنْتِ']).toContain(options[answer])
    }))
})

describe('verbPronounExercise distractor strategies', () => {
  test('leaves out pronouns for which another verb reads the same', () =>
    forAnyRandomness(() => {
      const { word, options, answer } = verbPronounExercise.generate(MAX_LEVELS, {
        rootType: 'assimilated',
        form: 4,
        tense: 'active.present.subjunctive',
        pronoun: '1s',
      })
      const correct = readingsOf(word)
        .filter((reading) => reading.pronoun != null)
        .map((reading) => ARABIC_PRONOUNS[reading.pronoun!])
      expect(options.filter((option) => correct.includes(option))).toEqual([options[answer]])
    }))
})

describe('verbPronounExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      expect(verbPronounExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(
        /^recognition:verb:[a-z]+:\d+:[\w.]+:\w+$/,
      )
    }))
})
