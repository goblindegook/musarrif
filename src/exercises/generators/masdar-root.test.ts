import { afterEach, describe, expect, test, vi } from 'vitest'
import { deriveMasdar } from '../../paradigms/nominal/masdar.ts'
import { getVerbById, verbs } from '../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../test/profiles'
import { forAnyRandomness } from '../../test/random'
import * as dimensions from '../dimensions.ts'
import { masdarRootExercise } from './masdar-root.ts'

describe('masdarRootExercise', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('returns kind "masdarRoot"', () => {
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('masdarRoot')
    })
  })

  test('returns exactly four options', () => {
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    })
  })

  test('returns unique options', () => {
    forAnyRandomness(() => {
      const { options } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    })
  })

  test('correct answer is a valid index', () => {
    forAnyRandomness(() => {
      const { options, answer } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    })
  })

  test('correct option matches an existing root with letters separated by spaces', () => {
    forAnyRandomness(() => {
      const { options, answer } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const correctRoot = options[answer].split(' ').join('')
      expect(verbs.map((verb) => verb.root.text)).toContain(correctRoot)
    })
  })

  test("word is one of the selected verb's masdars", () => {
    forAnyRandomness(() => {
      const exercise = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const selectedRoot = exercise.options[exercise.answer].split(' ').join('')
      const matchingVerbs = verbs.filter((verb) => verb.root.text === selectedRoot)

      expect(matchingVerbs.flatMap((verb) => deriveMasdar(verb).map(dimensions.exerciseDiacritics))).toContain(
        exercise.word,
      )
    })
  })

  test('includes exactly three wrong options and all differ from the correct root', () => {
    forAnyRandomness(() => {
      const { options, answer } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
      const wrongOptions = options.filter((_, index) => index !== answer)

      expect(wrongOptions).toHaveLength(3)
      expect(wrongOptions.every((option) => option !== options[answer])).toBe(true)
    })
  })

  test('adds mimi-masdar explanation layer when the selected masdar is mimi', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById('jwy-1')!)
    const exercise = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)
    expect(exercise.explanation).toMatchObject({
      category: 'nominal',
      nominal: 'masdar',
      isMasdarMimi: true,
    })
  })

  test('leaves out another root whose masdar reads the same', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById("$'w-1")!)

    forAnyRandomness(() => {
      const { options } = masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(options.filter((option) => ['ش ء و', 'ش ء ي'].includes(option))).toEqual(['ش ء و'])
    })
  })
})

describe('masdarRootExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () => {
    forAnyRandomness(() => {
      expect(masdarRootExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/^recognition:masdar:[a-z]+:\d+$/)
    })
  })
})
