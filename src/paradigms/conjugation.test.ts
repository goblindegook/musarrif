import fc from 'fast-check'
import { describe, expect, test } from 'vitest'
import { conjugate } from './conjugation'
import { getAvailableParadigms, verbs } from './verbs'

describe.each(['active', 'passive'] as const)('%s present', (voice) => {
  const arbitraryVerb = fc.constantFrom(
    ...verbs.filter(
      (verb) =>
        (voice === 'active' || verb.passive !== 'impersonal') &&
        getAvailableParadigms(verb).includes(`${voice}.present.indicative`),
    ),
  )

  test.each(['2fp', '3fp'] as const)('%s is unchanged across moods', (pronoun) => {
    fc.assert(
      fc.property(arbitraryVerb, (verb) => {
        const indicative = conjugate(verb, `${voice}.present.indicative`)[pronoun].map(String)
        expect(conjugate(verb, `${voice}.present.subjunctive`)[pronoun]).toMatchT(indicative)
        expect(conjugate(verb, `${voice}.present.jussive`)[pronoun]).toMatchT(indicative)
      }),
    )
  })

  test.each(['2fs', '2d', '3md', '3fd', '2mp', '3mp'] as const)(
    '%s has the same subjunctive and jussive forms',
    (pronoun) => {
      fc.assert(
        fc.property(arbitraryVerb, (verb) => {
          const subjunctive = conjugate(verb, `${voice}.present.subjunctive`)[pronoun].map(String)
          expect(conjugate(verb, `${voice}.present.jussive`)[pronoun]).toMatchT(subjunctive)
        }),
      )
    },
  )

  test.each(['indicative', 'subjunctive', 'jussive'] as const)('%s preserves pronoun symmetry', (mood) => {
    fc.assert(
      fc.property(arbitraryVerb, (verb) => {
        const present = conjugate(verb, `${voice}.present.${mood}`)
        expect(present['2ms']).toMatchT(present['3fs'].map(String))
        expect(present['2d']).toMatchT(present['3fd'].map(String))
      }),
    )
  })
})
