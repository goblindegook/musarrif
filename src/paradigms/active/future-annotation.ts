import type { DerivationSteps } from '../annotation-types'
import type { PronounId } from '../pronouns'
import type { Verb } from '../verbs'
import { conjugateFuture } from './future'
import { activePresentMoodDerivationSteps } from './present-annotation'

export function activeFutureDerivationSteps(verb: Verb, pronounId: PronounId): DerivationSteps {
  const word = conjugateFuture(verb)[pronounId][0]

  return [
    ...activePresentMoodDerivationSteps(verb, 'indicative', pronounId),
    {
      type: 'tense',
      tense: 'active.future',
      morphemes: word?.morphemes ?? [],
    },
  ]
}
