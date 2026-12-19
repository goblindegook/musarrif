import { activePastDerivationSteps } from '../active/past-annotation'
import type { DerivationStep } from '../annotation-types'
import type { PronounId } from '../pronouns'
import type { Verb } from '../verbs'
import { conjugatePassivePast } from './past'

export function passivePastDerivationSteps(verb: Verb, pronounId: PronounId): readonly DerivationStep[] {
  const activePastAnnotation = activePastDerivationSteps(verb, '3ms')
  const allForms = conjugatePassivePast(verb)

  const steps: readonly DerivationStep[] = [
    activePastAnnotation[0],
    activePastAnnotation[1],
    {
      type: 'tense',
      tense: 'passive.past',
      morphemes: allForms['3ms'][0]?.morphemes ?? [],
    },
  ]

  if (pronounId === '3ms') return steps

  return [
    ...steps,
    {
      type: 'pronoun',
      pronounId,
      morphemes: allForms[pronounId][0]?.morphemes ?? [],
    },
  ]
}
