import { mapRecord } from '../../primitives/objects'
import type { PronounId } from '../pronouns'
import { FATHA, SEEN } from '../tokens'
import type { Verb } from '../verbs'
import { particleMorpheme, Word } from '../word'
import { conjugatePresentMood } from './present'

export function conjugateFuture(verb: Verb): Record<PronounId, readonly Word[]> {
  return mapRecord(conjugatePresentMood(verb, 'indicative'), (words) =>
    words.map((word) => new Word([particleMorpheme(SEEN, FATHA), ...word.morphemes])),
  )
}
