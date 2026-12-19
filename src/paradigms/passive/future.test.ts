import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { PRONOUN_IDS } from '../pronouns'
import { getAvailableParadigms, verbs } from '../verbs'
import { conjugatePassiveFuture } from './future'
import { conjugatePassivePresentMood } from './present'

const SEEN = '\u0633'
const FATHA = '\u064E'

describe('passive future', () => {
  it('a verb marked as having no passive conjugates no future cell', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...verbs.filter((verb) => verb.passive === 'none')),
        fc.constantFrom(...PRONOUN_IDS),
        (verb, pronounId) => {
          expect(conjugatePassiveFuture(verb)[pronounId]).toMatchT([])
        },
      ),
    )
  })

  it('impersonal passive only conjugates 3ms in future', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          ...verbs.filter(
            (verb) => verb.passive === 'impersonal' && getAvailableParadigms(verb).includes('passive.future'),
          ),
        ),
        fc.constantFrom(...PRONOUN_IDS.filter((pronounId) => pronounId !== '3ms')),
        (verb, pronounId) => {
          expect(conjugatePassiveFuture(verb)[pronounId]).toMatchT([])
        },
      ),
    )
  })

  it('prefixes seen + fatḥa to passive present indicative', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          ...verbs.filter((verb) => {
            const available = getAvailableParadigms(verb)
            return verb.passive !== 'impersonal' && available.includes('passive.future')
          }),
        ),
        fc.constantFrom(...PRONOUN_IDS),
        (verb, pronoun) => {
          const present = conjugatePassivePresentMood(verb, 'indicative')
          const future = conjugatePassiveFuture(verb)

          expect(future[pronoun]).toMatchT(present[pronoun].map((word) => `${SEEN}${FATHA}${word}`))
        },
      ),
    )
  })
})
