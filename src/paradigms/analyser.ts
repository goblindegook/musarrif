import { memoize } from '@pacote/memoize'
import { conjugate } from './conjugation'
import { deriveMasdar } from './nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from './nominal/participle'
import { PRONOUN_IDS, type PronounId } from './pronouns'
import type { VerbParadigm } from './tense'
import { normalizeForComparison, normalizeHamza } from './tokens'
import { type DisplayVerb, frequencyRank, getAvailableParadigms, verbs } from './verbs'

export interface Reading {
  verb: DisplayVerb
  paradigm: VerbParadigm
  pronoun?: PronounId
  form: string
}

type FormReading = Omit<Reading, 'verb'>

// A cell can be written several ways (يَمُدَّ، يَمُدِّ، يَمْدُدْ); every spelling finds the reading, which reports the canonical form.
interface IndexedReading extends FormReading {
  spelling: string
}

// Lives here, not in search.ts, because search takes its form matches from this module.
export const normalizeQuery = (value: string): string =>
  normalizeForComparison(value)
    .replace(/\p{M}|\u0640/gu, '')
    .toLowerCase()

interface Letter {
  base: string
  marks: readonly string[]
}

function toLetters(text: string): Letter[] {
  return Array.from(
    normalizeHamza(text.normalize('NFC'))
      .normalize('NFD')
      .replace(/\u0640/g, '')
      .matchAll(/(\P{M})(\p{M}*)/gu),
    (match) => ({
      base: match[1],
      marks: [...match[2]],
    }),
  )
}

// Weak root letters can vanish when conjugated and a doubled letter shows once under a shadda, so only the rest must appear in order.
const STRONG_ROOT_LETTERS = new Map(
  verbs.map((verb) => [
    verb,
    verb.root.tokens
      .filter((token, index, root) => !token.isWeak && !token.isHamza && !token.equals(root[index - 1]))
      .map(String),
  ]),
)

function isSubsequence(needle: readonly string[], haystack: string): boolean {
  let matched = 0
  for (const letter of haystack) if (matched < needle.length && letter === needle[matched]) matched += 1
  return matched === needle.length
}

function paradigmReadings(verb: DisplayVerb, paradigm: VerbParadigm): readonly IndexedReading[] {
  switch (paradigm) {
    case 'active.participle': {
      const form = String(deriveActiveParticiple(verb))
      return [{ paradigm, form, spelling: form }]
    }
    case 'passive.participle': {
      const form = String(derivePassiveParticiple(verb))
      return [{ paradigm, form, spelling: form }]
    }
    case 'masdar':
      return deriveMasdar(verb).map((word) => ({ paradigm, form: String(word), spelling: String(word) }))
    case 'active.imperative':
    case 'active.past':
    case 'active.present.indicative':
    case 'active.present.subjunctive':
    case 'active.present.jussive':
    case 'active.future':
    case 'passive.past':
    case 'passive.present.indicative':
    case 'passive.present.subjunctive':
    case 'passive.present.jussive':
    case 'passive.future': {
      const table = conjugate(verb, paradigm)
      return PRONOUN_IDS.flatMap((pronoun) =>
        table[pronoun].map((spelling) => ({
          paradigm,
          pronoun,
          form: String(table[pronoun][0]),
          spelling: String(spelling),
        })),
      )
    }
  }
}

// Readings are keyed by their undiacritised letters. Every verb is kept once built: exercises analyse a new word each time, and a smaller cache rebuilt verbs faster than it reused them.
const verbReadings = memoize(
  (verb: DisplayVerb) => verb.id,
  (verb: DisplayVerb): ReadonlyMap<string, readonly IndexedReading[]> =>
    Map.groupBy(
      getAvailableParadigms(verb)
        .flatMap((paradigm) => paradigmReadings(verb, paradigm))
        // A verb without a passive derives an empty passive participle.
        .filter((reading) => reading.spelling.length > 0),
      (reading) => normalizeQuery(reading.spelling),
    ),
  { capacity: verbs.length },
)

// Callers pass forms with the same base letters, so only the marks are compared. Marks the user typed must appear on the form's letter; marks left out match anything.
function matchesForm(query: readonly Letter[], form: readonly Letter[]): boolean {
  return query.every((letter, index) => letter.marks.every((mark) => form[index].marks.includes(mark)))
}

export function analyse(query: string): readonly Reading[] {
  const matchedVerbs = query
    .split(/\s+/)
    // Words copied from a sentence carry punctuation and invisible direction marks. Search keeps them, Buckwalter needs them.
    .map((token) => token.replace(/[\p{P}\p{Cf}]/gu, ''))
    .filter((token) => /^[\u0621-\u064A\p{M}\u0640]+$/u.test(token))
    .flatMap((token) => {
      const letters = toLetters(token)
      const stripped = normalizeQuery(token)
      return verbs.flatMap((verb) =>
        isSubsequence(STRONG_ROOT_LETTERS.get(verb) ?? [], stripped)
          ? (verbReadings(verb).get(stripped) ?? [])
              .filter((reading) => matchesForm(letters, toLetters(reading.spelling)))
              .map(({ spelling: _, ...reading }) => ({ verb, ...reading }))
          : [],
      )
    })

  // Two spellings of one cell can share their letters (يَمُدَّ، يَمُدِّ): the cell is still one reading.
  const unique = [
    ...new Map(
      matchedVerbs.map((reading) => [
        `${reading.verb.id} ${reading.paradigm} ${reading.pronoun ?? ''} ${reading.form}`,
        reading,
      ]),
    ).values(),
  ]

  return unique.toSorted((a, b) => frequencyRank(a.verb) - frequencyRank(b.verb))
}
