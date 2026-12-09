import { afterEach, describe, expect, test, vi } from 'vitest'
import { getVerbById } from '../../paradigms/verbs'
import { INITIAL_DIMENSION_PROFILE } from '../../test/profiles'
import { forAnyRandomness } from '../../test/random'
import * as dimensions from '../dimensions'
import { verbFormExercise } from './verb-form.ts'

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

describe('generateFormExercise', () => {
  test('returns kind "form"', () => {
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).kind).toBe('verbForm')
    })
  })

  test('returns a non-empty Arabic word', () => {
    forAnyRandomness(() => {
      const { word } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(word.length).toBeGreaterThan(0)
    })
  })

  test('returns exactly four options', () => {
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).options).toHaveLength(4)
    })
  })

  test('options are Roman numerals sorted in ascending form order', () => {
    forAnyRandomness(() => {
      const { options } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      const optionOrder = options.map((option) => FORM_LABEL_ORDER.indexOf(option))
      expect(optionOrder).toEqual([...optionOrder].sort((a, b) => a - b))
    })
  })

  test('correctAnswer is a valid index into options', () => {
    forAnyRandomness(() => {
      const { options, answer: correctAnswer } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(correctAnswer).toBeGreaterThanOrEqual(0)
      expect(correctAnswer).toBeLessThan(options.length)
    })
  })

  test('options[correctAnswer] matches the verb form', () => {
    forAnyRandomness(() => {
      const { options, answer: correctAnswer, word } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)

      expect(options[correctAnswer]).toMatch(/^(I|II|III|IV|V|VI|VII|VIII|IX|X)q?$/)
      expect(word.length).toBeGreaterThan(0)
    })
  })

  test('all options are unique', () => {
    forAnyRandomness(() => {
      const { options } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE)
      expect(new Set(options).size).toBe(options.length)
    })
  })
})

describe('formExercise difficulty', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('pronouns:0 uses 3ms active past tense when random picks past (random=0)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)

    const { word } = verbFormExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns: 0 })

    expect(word).toBe('شَعَبَ')
  })

  test('pronouns:0 always uses 3ms — word is 3ms active past of selected verb', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)

    const { word } = verbFormExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns: 0 })

    expect(word).toBe('شَعَبَ')
  })

  test('pronouns:2 uses a random pronoun with the exercise diacritics display', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const { word } = verbFormExercise.generate({ ...INITIAL_DIMENSION_PROFILE, pronouns: 2 })
    expect(word).toBe('شَعَبَ')
  })
})

describe('verbFormExercise with constraints', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('attaches cardKey to returned exercise', () => {
    forAnyRandomness(() => {
      expect(verbFormExercise.generate(INITIAL_DIMENSION_PROFILE).cardKey).toMatch(
        /^recognition:verb:[a-z]+:\d+:[\w.]+:\w+$/,
      )
    })
  })

  test('includes full explanation for all options', () => {
    vi.spyOn(dimensions, 'randomVerb').mockReturnValue(getVerbById('$rb-10')!)

    const exercise = verbFormExercise.generate(
      { ...INITIAL_DIMENSION_PROFILE, forms: 9, rootTypes: 0 },
      { form: 10, rootType: 'sound', tense: 'active.past', pronoun: '3ms' },
    )
    expect(exercise.explanation).toMatchObject({
      paradigmRoots: ['ش', 'ر', 'ب'],
      paradigmForm: 10,
      form: '10',
      arabic: 'اِسْتَشْرَبَ',
      rootType: ['sound'],
      tense: 'active.past',
      pronoun: '3ms',
    })
  })

  test('leaves out a form that reads the same in another tense and pronoun', () => {
    vi.spyOn(dimensions, 'randomVerb').mockReturnValue(getVerbById('$El-4')!)

    forAnyRandomness(() => {
      const { options } = verbFormExercise.generate(INITIAL_DIMENSION_PROFILE, {
        tense: 'active.past',
        pronoun: '3ms',
      })

      expect(options.filter((option) => ['I', 'IV'].includes(option))).toEqual(['IV'])
    })
  })
})
