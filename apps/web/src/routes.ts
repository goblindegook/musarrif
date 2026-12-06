import type { Reading } from '../../../src/paradigms/analyser'
import { isMood, isTense, isVoice, type Mood, type NonPresentTense, type Voice } from '../../../src/paradigms/tense'
import type { DisplayVerb } from '../../../src/paradigms/verbs'
import { createRouting } from './hooks/useRouting'

export type AppRoute =
  | readonly []
  | readonly ['verbs']
  | readonly ['verbs', verbId: string]
  | readonly ['verbs', verbId: string, voice: Voice]
  | readonly ['verbs', verbId: string, voice: Voice, tense: NonPresentTense | 'present']
  | readonly ['verbs', verbId: string, voice: Voice, tense: 'present', mood: Mood]
  | readonly ['verbs', verbId: string, voice: 'active', tense: 'imperative']
  | readonly ['test']

export const { Route, Router, RoutingProvider, useRouting } = createRouting({
  mode: import.meta.env?.VITE_ROUTING_MODE === 'hash' ? 'hash' : 'path',
  parse,
})

// Nominal readings have no pronoun, so the nominal itself is the fragment on the verb page.
export function verbTarget(verb: DisplayVerb, reading?: Reading): { route: AppRoute; fragment?: string } {
  if (reading == null) return { route: ['verbs', verb.id] }
  const [voice, tense, mood] = reading.paradigm.split('.')
  const pronoun = reading.pronoun
  if (pronoun == null || !isVoice(voice) || !isTense(tense))
    return { route: ['verbs', verb.id], fragment: reading.paradigm }
  if (tense === 'imperative') return { route: ['verbs', verb.id, 'active', tense], fragment: pronoun }
  if (tense === 'present' && isMood(mood)) return { route: ['verbs', verb.id, voice, tense, mood], fragment: pronoun }
  return { route: ['verbs', verb.id, voice, tense], fragment: pronoun }
}

function parse(segments: readonly string[]): AppRoute {
  if (!segments.at(0)) return []
  if (segments.at(0) === 'test') return ['test']
  if (segments.at(0) !== 'verbs') return parse(segments.slice(1))

  const [_, verbId, voice, tense, mood] = segments

  if (!verbId?.match(/^[^-]{3,5}-\d+(-[aiu]-[aiu])?$/)) return ['verbs']
  if (!isVoice(voice)) return ['verbs', verbId]
  if (!isTense(tense)) return ['verbs', verbId, voice, 'past']

  if (tense === 'present') {
    if (!isMood(mood)) return ['verbs', verbId, voice, tense]
    return ['verbs', verbId, voice, tense, mood]
  }

  if (tense === 'imperative') {
    if (voice === 'passive') return ['verbs', verbId, 'passive', 'past']
    return ['verbs', verbId, 'active', 'imperative']
  }

  return ['verbs', verbId, voice, tense]
}
