import { afterEach, describe, expect, test, vi } from 'vitest'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../paradigms/nominal/participle.ts'
import { getVerbById, verbs } from '../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../test/profiles'
import { forAnyRandomness } from '../../test/random'
import * as dimensions from '../dimensions.ts'
import { exerciseDiacritics } from '../dimensions.ts'
import { verbParticipleExercise } from './verb-participle.ts'

describe('verbParticipleExercise', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('returns kind "verbParticiple"', () => {
    forAnyRandomness(() => {
      expect(verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('verbParticiple')
    })
  })

  test('attaches nominal explanation layers for the selected participle type', () => {
    forAnyRandomness(() => {
      const exercise = verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(exercise.explanation).toMatchObject({ category: 'nominal', nominal: /Participle/ })
    })
  })

  test('returns exactly four options', () => {
    forAnyRandomness(() => {
      expect(verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    })
  })

  test('correct answer is a valid index into options', () => {
    forAnyRandomness(() => {
      const { options, answer } = verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    })
  })

  test('all options are unique by visible label', () => {
    forAnyRandomness(() => {
      const exercise = verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(new Set(exercise.options).size).toBe(exercise.options.length)
    })
  })

  test('every option shows a word', () => {
    forAnyRandomness(() => {
      expect(verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE).options).toEqual(
        Array(4).fill(expect.stringMatching(/\p{L}/u)),
      )
    })
  })

  test('offers the regular passive pattern as a wrong option for a verb without a passive', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById('SlH-1')!)

    const options = Array.from(
      { length: 100 },
      () => verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE).options,
    ).flat()

    expect(options).toContain('مَصلوح')
  })

  test('answer matches requested participle type for the shown verb', () => {
    forAnyRandomness(() => {
      const exercise = verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE)

      const matchingVerbs = verbs.filter((verb) => exerciseDiacritics(verb.lemma) === exercise.word)

      const answer = exercise.options[exercise.answer]

      expect(
        exercise.participle === 'active'
          ? matchingVerbs.some((verb) => exerciseDiacritics(deriveActiveParticiple(verb)) === answer)
          : matchingVerbs.some((verb) => exerciseDiacritics(derivePassiveParticiple(verb)) === answer),
      ).toBe(true)
    })
  })
})

describe('verbParticipleExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () => {
    forAnyRandomness(() => {
      expect(verbParticipleExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(
        /^production:participle:[a-z]+:\d+$/,
      )
    })
  })
})
