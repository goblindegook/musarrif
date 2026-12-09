import { afterEach, describe, expect, test, vi } from 'vitest'
import { deriveActiveParticiple, derivePassiveParticiple } from '../../paradigms/nominal/participle.ts'
import { getVerbById, verbs } from '../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../test/profiles'
import { forAnyRandomness } from '../../test/random'
import * as dimensions from '../dimensions.ts'
import { exerciseDiacritics } from '../dimensions.ts'
import { participleVerbExercise } from './participle-verb.ts'

describe('participleVerbExercise', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('returns kind "participleVerb"', () => {
    forAnyRandomness(() => {
      expect(participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('participleVerb')
    })
  })

  test('attaches nominal explanation layers for the selected participle type', () => {
    forAnyRandomness(() => {
      const exercise = participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(exercise.explanation).toMatchObject({ category: 'nominal', nominal: /Participle/ })
    })
  })

  test('returns exactly four options', () => {
    forAnyRandomness(() => {
      expect(participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    })
  })

  test('correct answer is a valid index into options', () => {
    forAnyRandomness(() => {
      const { options, answer } = participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    })
  })

  test('all options are unique by visible label', () => {
    forAnyRandomness(() => {
      const exercise = participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(new Set(exercise.options).size).toBe(exercise.options.length)
    })
  })

  test('prompt type matches the shown participle word for the selected answer', () => {
    forAnyRandomness(() => {
      const exercise = participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      const answerLabel = exercise.options[exercise.answer]
      const matches = verbs.filter((verb) => exerciseDiacritics(verb.lemma) === answerLabel)

      const valid =
        exercise.participle === 'active'
          ? matches.some((verb) => exerciseDiacritics(deriveActiveParticiple(verb)) === exercise.word)
          : matches.some((verb) => exerciseDiacritics(derivePassiveParticiple(verb)) === exercise.word)

      expect(valid).toBe(true)
    })
  })

  test('leaves out a sibling verb that shares the shown participle', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById("$n'-1-a-a")!)
    vi.spyOn(dimensions, 'randomGeneratedVerb').mockReturnValueOnce(getVerbById("$n'-1-i-a")!)

    const { options } = participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

    expect(options.filter((option) => ['شَنَأَ', 'شَنئَ'].includes(option))).toEqual(['شَنَأَ'])
  })
})

describe('participleVerbExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () => {
    forAnyRandomness(() => {
      expect(participleVerbExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(
        /^recognition:participle:[a-z]+:\d+$/,
      )
    })
  })
})
