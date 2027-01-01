import { afterEach, expect, test, vi } from 'vitest'
import { getVerbById } from '../../../paradigms/verbs'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import * as dimensions from '../../dimensions'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions'
import { readingsOf } from '../../distractors'
import { conjugationVerbExercise } from './conjugation-verb'

afterEach(() => {
  vi.restoreAllMocks()
})

test('asks for the lemma of the requested conjugation', () =>
  forAnyRandomness(() => {
    const { word, spokenWord, options, answer, answerText, cardKey } = conjugationVerbExercise.generate(
      { ...INITIAL_DIMENSION_PROFILE, pronouns: 1 },
      { tense: 'active.past', pronoun: '1s' },
    )
    expect(cardKey).toBe('recognition:verb:sound:1:active.past:1s')
    expect(word).toBe(exerciseDiacritics(spokenWord))
    const lemmas = readingsOf(word)
      .filter((r) => r.paradigm === 'active.past' && r.pronoun === '1s')
      .map((r) => r.verb.lemma)
    expect(lemmas).toContain(answerText?.[0])
    expect(options.filter((option) => lemmas.map((lemma) => exerciseDiacritics(lemma)).includes(option))).toEqual([
      options[answer],
    ])
  }))

test.each([
  [INITIAL_DIMENSION_PROFILE, {}],
  [{ ...INITIAL_DIMENSION_PROFILE, pronouns: 2 }, {}],
  [MAX_LEVELS, {}],
  [MAX_LEVELS, { rootType: 'assimilated' }],
  [MAX_LEVELS, { rootType: 'hollow' }],
  [MAX_LEVELS, { rootType: 'defective' }],
] as const)('offers four distinct options with only one possible lemma at %o with %o', (profile, constraints) =>
  forAnyRandomness(() => {
    const { word, options, answer } = conjugationVerbExercise.generate(profile, constraints)
    const lemmas = readingsOf(word)
      .filter((r) => r.pronoun)
      .map((r) => exerciseDiacritics(r.verb.lemma))
    expect(options).toHaveLength(4)
    expect(new Set(options).size).toBe(4)
    expect(options.filter((option) => lemmas.includes(option))).toEqual([options[answer]])
  }),
)

test('can offer a lemma that differs from the prompt only by its shadda', () => {
  vi.spyOn(dimensions, 'randomVerb').mockReturnValue(getVerbById('ktb-1')!)

  expect(
    Array.from(
      { length: 200 },
      () => conjugationVerbExercise.generate(MAX_LEVELS, { tense: 'active.past', pronoun: '3ms' }).options,
    ).flat(),
  ).toContain('كَتَّبَ')
})

test('puts at most one shadda on a letter', async () => {
  vi.spyOn(dimensions, 'randomVerb').mockReturnValue(getVerbById('rzz-2')!)

  await forAnyRandomness(() => {
    const { options } = conjugationVerbExercise.generate(MAX_LEVELS, { tense: 'active.past', pronoun: '3ms' })
    expect(options.every((option) => !/\u0651\p{M}*\u0651/u.test(option))).toBe(true)
  })
})

test('uses the same lemma for multiple choice, typing and speech', () =>
  forAnyRandomness(() => {
    const { inputModes, answerText, options, answer } = conjugationVerbExercise.generate(INITIAL_DIMENSION_PROFILE)
    expect(inputModes).toEqual(['multiple-choice', 'keyboard', 'speech'])
    expect(exerciseDiacritics(answerText![0])).toBe(options[answer])
  }))

test.each(['passive.present.indicative', 'passive.present.subjunctive', 'passive.present.jussive'] as const)(
  'excludes a matching Form IV lemma outside the lexicon in the %s',
  async (tense) => {
    vi.spyOn(dimensions, 'randomVerb').mockReturnValue(getVerbById('$Eb-1')!)

    await forAnyRandomness(() => {
      const { options } = conjugationVerbExercise.generate(MAX_LEVELS, { tense, pronoun: '3ms' })
      // Sound Forms I and IV share the passive present.
      expect(options.filter((option) => ['شَعَبَ', 'أَشعَبَ'].includes(option))).toEqual(['شَعَبَ'])
    })
  },
)
