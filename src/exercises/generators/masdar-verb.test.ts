import { afterEach, describe, expect, test, vi } from 'vitest'
import { deriveMasdar } from '../../paradigms/nominal/masdar.ts'
import { getVerbById, verbs } from '../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../test/profiles'
import { forAnyRandomness } from '../../test/random'
import * as dimensions from '../dimensions.ts'
import { exerciseDiacritics } from '../dimensions.ts'
import { masdarVerbExercise } from './masdar-verb.ts'

describe('masdarVerbExercise', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('returns kind "masdarVerb"', () => {
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('masdarVerb')
    })
  })

  test('returns exactly four options', () => {
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    })
  })

  test('correct answer is a valid index into options', () => {
    forAnyRandomness(() => {
      const { options, answer } = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    })
  })

  test('all options are unique by visible label', () => {
    forAnyRandomness(() => {
      const exercise = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(new Set(exercise.options).size).toBe(exercise.options.length)
    })
  })

  test('answer points to a verb whose masdar matches the exercise word', () => {
    forAnyRandomness(() => {
      const exercise = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

      const answerLabel = exercise.options[exercise.answer]

      const matches = verbs.filter((verb) => exerciseDiacritics(verb.lemma) === answerLabel)

      expect(
        matches.some((verb) => deriveMasdar(verb).some((masdar) => exerciseDiacritics(masdar) === exercise.word)),
      ).toBe(true)
    })
  })

  test('adds mimi-masdar explanation layer when the selected masdar is mimi', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById('jwy-1')!)
    const exercise = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)
    expect(exercise.explanation).toMatchObject({
      category: 'nominal',
      nominal: 'masdar',
      isMasdarMimi: true,
    })
  })

  test('leaves out a sibling verb that shares the shown masdar', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById("$n'-1-a-a")!)
    vi.spyOn(dimensions, 'randomGeneratedVerb').mockReturnValueOnce(getVerbById("$n'-1-i-a")!)

    const { options } = masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE)

    expect(options.filter((option) => ['شَنَأَ', 'شَنئَ'].includes(option))).toEqual(['شَنَأَ'])
  })
})

describe('masdarVerbExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () => {
    forAnyRandomness(() => {
      expect(masdarVerbExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/^recognition:masdar:[a-z]+:\d+$/)
    })
  })
})
