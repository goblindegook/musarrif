import { describe, expect, test } from 'vitest'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions'
import { conjugationExercise } from './conjugation'

describe('conjugationExercise', () => {
  test('a third-person focus still allows second-person imperatives', () => {
    expect(
      Array.from({ length: 200 }).some(() =>
        conjugationExercise
          .generate({ ...INITIAL_DIMENSION_PROFILE, tenses: 3 }, { pronoun: '3ms' })
          .cardKey.endsWith(':active.imperative:2ms'),
      ),
    ).toBe(true)
  })

  test('returns kind "conjugation"', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('conjugation')
    }))

  test('returns a non-empty Arabic word', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate(INITIAL_DIMENSION_PROFILE).word.length).toBeGreaterThan(0)
    }))

  test('returns exactly four options', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    }))

  test('all options are unique', () =>
    forAnyRandomness(() => {
      const { options } = conjugationExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    }))

  test('answer is a valid index', () =>
    forAnyRandomness(() => {
      const { options, answer } = conjugationExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    }))

  test('options[answer] is a non-empty Arabic string', () =>
    forAnyRandomness(() => {
      const { options, answer } = conjugationExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(options[answer].length).toBeGreaterThan(0)
    }))

  test('includes speech in inputModes', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate(INITIAL_DIMENSION_PROFILE).inputModes).toContain('speech')
    }))
})

describe('conjugationExercise difficulty', () => {
  test('word uses the exercise diacritics display', () =>
    forAnyRandomness(() => {
      const { word, spokenWord } = conjugationExercise.generate(MAX_LEVELS)
      expect(word).toBe(exerciseDiacritics(spokenWord))
    }))

  test('pronouns:0/tenses:0: answer is the 3ms active past shown as the word', () =>
    forAnyRandomness(() => {
      const { options, answer, word } = conjugationExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(options[answer]).toBe(word)
    }))

  test('pronouns:0/tenses:0: asks for the 3ms active past without voice', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate(INITIAL_DIMENSION_PROFILE)).toMatchObject({
        tense: 'active.past',
        pronoun: '3ms',
        withVoice: false,
      })
    }))

  test('tenses:3: omits voice (voice not yet unlocked)', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns: 2, tenses: 3 })).toMatchObject({
        withVoice: false,
      })
    }))

  test('tenses:4: names the voice', () =>
    forAnyRandomness(() => {
      expect(conjugationExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns: 2, tenses: 4 })).toMatchObject({
        withVoice: true,
      })
    }))
})

describe('conjugationExercise distractors', () => {
  test.each([
    { level: 'easy', pronouns: 0, tenses: 0 },
    { level: 'medium', pronouns: 1, tenses: 2 },
    { level: 'hard', pronouns: 2, tenses: 2 },
  ] as const)('$level profile: options are distinct non-empty strings', ({ pronouns, tenses }) =>
    forAnyRandomness(() => {
      const { options } = conjugationExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns, tenses })
      expect(options.every((o) => o.length > 0)).toBe(true)
      expect(new Set(options).size).toBe(options.length)
    }),
  )
})

describe('conjugationExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () =>
    forAnyRandomness(() => {
      const exercise = conjugationExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(exercise.cardKey).toMatch(/^production:verb:[a-z]+:\d+:[\w.]+:\w+$/)
    }))

  test('cardKey reflects constrained form', () =>
    forAnyRandomness(() => {
      const exercise = conjugationExercise.generate({ ...INITIAL_DIMENSION_PROFILE, forms: 1 }, { form: 2 })
      expect(exercise.cardKey).toMatch(/^production:verb:[a-z]+:2:/)
    }))

  test('cardKey reflects constrained tense', () =>
    forAnyRandomness(() => {
      const exercise = conjugationExercise.generate(INITIAL_DIMENSION_PROFILE, {
        tense: 'active.past',
        pronoun: '3ms',
      })
      expect(exercise.cardKey).toContain(':active.past:3ms')
    }))

  test('forces 3ms for impersonal passive constraints and keeps the answer non-empty', () =>
    forAnyRandomness(() => {
      // The passive of a sound Form VII verb is always impersonal.
      const { pronoun, cardKey, options, answer } = conjugationExercise.generate(MAX_LEVELS, {
        rootType: 'sound',
        form: 7,
        tense: 'passive.present.subjunctive',
        pronoun: '2mp',
      })

      expect(pronoun).toBe('3ms')
      expect(cardKey).toBe('production:verb:sound:7:passive.present.subjunctive:3ms')
      expect(options[answer]).toMatch(/\p{L}/u)
    }))
})
