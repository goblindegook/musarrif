import { expect, test } from 'vitest'
import { normalizeQuery } from '../../../paradigms/analyser'
import { conjugate } from '../../../paradigms/conjugation'
import { getVerb, verbs } from '../../../paradigms/verbs'
import { INITIAL_DIMENSION_PROFILE } from '../../../test/profiles'
import { forAnyRandomness } from '../../../test/random'
import { exerciseDiacritics, MAX_LEVELS } from '../../dimensions'
import { readingsOf } from '../../distractors'
import { conjugationVerbExercise } from './conjugation-verb'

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

test('can offer a Form II lemma that differs from the prompt only by its shadda', () => {
  const formII = verbs.filter((verb) => verb.form === 2).map((verb) => exerciseDiacritics(verb.lemma))

  expect(
    Array.from({ length: 1000 }).some(() => {
      const { word, options } = conjugationVerbExercise.generate(MAX_LEVELS, {
        rootType: 'sound',
        form: 1,
        tense: 'active.past',
        pronoun: '3ms',
      })
      return options.some((option) => formII.includes(option) && option.replace('\u0651', '') === word)
    }),
  ).toBe(true)
})

test('puts at most one shadda on a letter', () =>
  forAnyRandomness(() => {
    const { options } = conjugationVerbExercise.generate(MAX_LEVELS, { rootType: 'doubled', form: 2 })
    expect(options.every((option) => !/\u0651\p{M}*\u0651/u.test(option))).toBe(true)
  }))

test('uses the same lemma for multiple choice, typing and speech', () =>
  forAnyRandomness(() => {
    const { inputModes, answerText, options, answer } = conjugationVerbExercise.generate(INITIAL_DIMENSION_PROFILE)
    expect(inputModes).toEqual(['multiple-choice', 'keyboard', 'speech'])
    expect(exerciseDiacritics(answerText![0])).toBe(options[answer])
  }))

test.each(['passive.present.indicative', 'passive.present.subjunctive', 'passive.present.jussive'] as const)(
  'excludes the matching Form IV lemma for sound Form I in the %s',
  (tense) =>
    forAnyRandomness(
      () => {
        const { word, options, answer } = conjugationVerbExercise.generate(MAX_LEVELS, {
          rootType: 'sound',
          form: 1,
          tense,
          pronoun: '3ms',
        })
        // Sound Forms I and IV share the passive present, unless the Form IV verb has no passive.
        const formIV = getVerb(normalizeQuery(options[answer]), 4)
        const matches = conjugate(formIV, tense)['3ms'].some((form) => exerciseDiacritics(form) === word)
        expect(matches && options.includes(exerciseDiacritics(formIV.lemma))).toBe(false)
      },
      [0, 1],
      100,
    ),
)
