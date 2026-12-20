import { afterEach, describe, expect, test, vi } from 'vitest'
import { deriveMasdar } from '../../paradigms/nominal/masdar.ts'
import { formatFormLabel, getAvailableParadigms, getVerbById, verbs } from '../../paradigms/verbs.ts'
import { INITIAL_DIMENSION_PROFILE } from '../../test/profiles'
import { forAnyRandomness } from '../../test/random'
import * as dimensions from '../dimensions.ts'
import { exerciseDiacritics } from '../dimensions.ts'
import { masdarFormExercise } from './masdar-form.ts'

const FORM_LABEL_ORDER = [
  'I',
  'Iq',
  'II',
  'IIq',
  'III',
  'IIIq',
  'IV',
  'IVq',
  'V',
  'Vq',
  'VI',
  'VIq',
  'VII',
  'VIIq',
  'VIII',
  'VIIIq',
  'IX',
  'IXq',
  'X',
  'Xq',
]

describe('masdarFormExercise', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('returns kind "masdarForm"', () => {
    forAnyRandomness(() => {
      expect(masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('masdarForm')
    })
  })

  test('returns a non-empty Arabic word', () => {
    forAnyRandomness(() => {
      const { word } = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(word.length).toBeGreaterThan(0)
    })
  })

  test('returns exactly four options', () => {
    forAnyRandomness(() => {
      expect(masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    })
  })

  test('options are Roman numerals sorted in ascending form order', () => {
    forAnyRandomness(() => {
      const { options } = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      const optionOrder = options.map((option) => FORM_LABEL_ORDER.indexOf(option))
      expect(optionOrder).toEqual([...optionOrder].sort((a, b) => a - b))
    })
  })

  test('correct answer is a valid index into options', () => {
    forAnyRandomness(() => {
      const { options, answer } = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(answer).toBeGreaterThanOrEqual(0)
      expect(answer).toBeLessThan(options.length)
    })
  })

  test('all options are unique', () => {
    forAnyRandomness(() => {
      const { options } = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    })
  })

  test('word matches at least one masdar for the selected form in easy difficulty', () => {
    forAnyRandomness(() => {
      const exercise = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      const selectedForm = exercise.options[exercise.answer]
      const matchingVerbs = verbs.filter((verb) => formatFormLabel(verb.form, verb.root.text) === selectedForm)

      expect(
        matchingVerbs.some(
          (verb) =>
            getAvailableParadigms(verb).includes('masdar') &&
            deriveMasdar(verb).some((masdar) => exerciseDiacritics(masdar) === exercise.word),
        ),
      ).toBe(true)
    })
  })

  test('adds mimi-masdar explanation layer when the selected masdar is mimi', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById('jwy-1')!)
    const exercise = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)
    expect(exercise.explanation).toMatchObject({
      category: 'nominal',
      nominal: 'masdar',
      isMasdarMimi: true,
    })
  })

  test('leaves out a form of another root whose masdar reads the same', () => {
    vi.spyOn(dimensions, 'randomNominalVerb').mockReturnValue(getVerbById('jwr-4')!)

    forAnyRandomness(() => {
      const { options } = masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(options.filter((option) => ['I', 'IV'].includes(option))).toEqual(['IV'])
    })
  })
})

describe('masdarFormExercise with constraints', () => {
  test('attaches cardKey to returned exercise', () => {
    forAnyRandomness(() => {
      expect(masdarFormExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(/^recognition:masdar:[a-z]+:\d+$/)
    })
  })
})
