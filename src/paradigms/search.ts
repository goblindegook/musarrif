import { transliterateReverse } from '@pacote/buckwalter'
import { memoize } from '@pacote/memoize'
import { wordDistance } from '../primitives/strings'
import { conjugate } from './conjugation'
import { deriveMasdar } from './nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from './nominal/participle'
import type { VerbParadigm } from './tense'
import { ALIF, HAMZA, normalizeForComparison, normalizeHamza } from './tokens'
import {
  type DisplayVerb,
  findVerbsByRoot,
  findVerbsByRootPrefix,
  frequencyRank,
  getAvailableParadigms,
  verbs,
} from './verbs'
import type { Word } from './word'

interface SearchOptions {
  language: string
  gloss: (key: string) => string | undefined
}

const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  language: '',
  gloss: (key: string) => key,
}

function searchInternal(query: string, options = DEFAULT_SEARCH_OPTIONS): DisplayVerb[] {
  const normalizedQuery = normalizeQuery(query)
  if (normalizedQuery.length < 2) return verbs

  const formMatches = new Set(findVerbsByForm(query))
  const words = normalizedQuery.split(/[^ء-ي]+/).filter(Boolean)
  const candidates = [
    ...words,
    // A bare alif usually stands for a hamza the user did not type.
    ...words.map((word) => word.replaceAll(String(ALIF), String(HAMZA))),
    ...[query, query.toLowerCase()].map((value) => transliterateReverse(value).replace(/[^ء-ي]/g, '')),
    transliterateReverse(foldRomanisedDigraphs(query)).replace(/[^ء-ي]/g, ''),
  ]

  return Array.from(
    new Set([
      ...candidates.flatMap(matchVerbsForCandidate),
      ...formMatches,
      ...verbs.filter(
        (verb) =>
          verb.id.toLowerCase().startsWith(normalizedQuery) ||
          normalizeQuery(verb.lemma).startsWith(normalizedQuery) ||
          (options.language && normalizeQuery(options.gloss(verb.id) ?? '').includes(normalizedQuery)),
      ),
    ]),
  )
    .map((verb) => {
      // Lemma distance cannot tell an exact root from a root-prefix match: ءمن and منع both sit 3 edits from "امن ب".
      const group = candidates.includes(verb.root) ? 0 : formMatches.has(verb) ? 1 : 2
      return {
        verb,
        group,
        // Form matches rank by frequency alone, so the lemma distance must not split them.
        distance: group === 1 ? 0 : wordDistance(normalizedQuery, normalizeQuery(verb.lemma)),
        translation: normalizeQuery(options.gloss(verb.id) ?? ''),
      }
    })
    .toSorted(
      (a, b) =>
        a.group - b.group ||
        a.distance - b.distance ||
        frequencyRank(a.verb) - frequencyRank(b.verb) ||
        a.verb.root.localeCompare(b.verb.root) ||
        a.translation.localeCompare(b.translation),
    )
    .map((entry) => entry.verb)
}

export const search = memoize(
  // Typed diacritics narrow form matches, so the key keeps them.
  (query: string, options?: SearchOptions) => [query.trim(), options?.language].join(':'),
  searchInternal,
  { capacity: 10000 },
)

const DIGRAPH_FOLDS: Record<string, string> = {
  kh: 'x',
  dh: '*',
  sh: '$',
  th: 'v',
  gh: 'g',
}

function foldRomanisedDigraphs(value: string): string {
  return value.replace(/kh|dh|sh|th|gh/gi, (match) => DIGRAPH_FOLDS[match.toLowerCase()])
}

function matchVerbsForCandidate(candidate: string): readonly DisplayVerb[] {
  if (!candidate) return []
  const exact = findVerbsByRoot(candidate)
  return exact.length > 0 ? exact : findVerbsByRootPrefix(candidate)
}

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
    normalizeHamza(text)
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
    verb.rootTokens
      .filter((token, index, root) => !token.isWeak && !token.isHamza && !token.equals(root[index - 1]))
      .map(String),
  ]),
)

function isSubsequence(needle: readonly string[], haystack: string): boolean {
  let matched = 0
  for (const letter of haystack) if (matched < needle.length && letter === needle[matched]) matched += 1
  return matched === needle.length
}

function paradigmForms(verb: DisplayVerb, paradigm: VerbParadigm): readonly Word[] {
  switch (paradigm) {
    case 'active.participle':
      return [deriveActiveParticiple(verb)]
    case 'passive.participle':
      return [derivePassiveParticiple(verb)]
    case 'masdar':
      return deriveMasdar(verb)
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
    case 'passive.future':
      return Object.values(conjugate(verb, paradigm))
  }
}

// Forms stay plain strings, keyed by their undiacritised letters, and only a few hundred verbs are kept: caching every verb would hold the whole reverse index.
const verbForms = memoize(
  (verb: DisplayVerb) => verb.id,
  (verb: DisplayVerb): ReadonlyMap<string, readonly string[]> =>
    Map.groupBy(
      getAvailableParadigms(verb)
        .flatMap((paradigm) => paradigmForms(verb, paradigm))
        .map(String)
        // The conjugator returns an empty word for cells that do not exist.
        .filter((form) => form.length > 0),
      normalizeQuery,
    ),
  { capacity: 1000 },
)

// Callers pass forms with the same base letters, so only the marks are compared. Marks the user typed must appear on the form's letter; marks left out match anything.
function matchesForm(query: readonly Letter[], form: readonly Letter[]): boolean {
  return query.every((letter, index) => letter.marks.every((mark) => form[index].marks.includes(mark)))
}

function findVerbsByForm(query: string): readonly DisplayVerb[] {
  return query
    .split(/\s+/)
    .filter((token) => /^[\u0621-\u064A\p{M}\u0640]+$/u.test(token))
    .flatMap((token) => {
      const letters = toLetters(token)
      const stripped = normalizeQuery(token)
      return verbs.filter(
        (verb) =>
          isSubsequence(STRONG_ROOT_LETTERS.get(verb) ?? [], stripped) &&
          (verbForms(verb).get(stripped) ?? []).some((form) => matchesForm(letters, toLetters(form))),
      )
    })
}
