import { mapRecord } from '../../primitives/objects'
import type { PronounId } from '../pronouns'
import type { Verb } from '../verbs'
import type { Word } from '../word'

export function constrainPassiveConjugation(
  verb: Verb,
  conjugation: Record<PronounId, readonly Word[]>,
): Record<PronounId, readonly Word[]> {
  if (verb.passive === 'none') return mapRecord(conjugation, () => [])
  if (verb.passive !== 'impersonal') return conjugation
  return mapRecord(conjugation, (value, pronounId) => (pronounId === '3ms' ? value : []))
}
