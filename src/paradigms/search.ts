import { transliterateReverse } from '@pacote/buckwalter'
import { memoize } from '@pacote/memoize'
import { wordDistance } from '../primitives/strings'
import { analyse, normalizeQuery } from './analyser'
import { ALIF, HAMZA } from './tokens'
import { type DisplayVerb, findVerbsByRoot, findVerbsByRootPrefix, frequencyRank, verbs } from './verbs'

export { normalizeQuery }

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
  if (normalizedQuery.length === 0) return verbs

  const formMatches = new Set(analyse(query).map((reading) => reading.verb))
  const words = normalizedQuery.split(/[^ء-ي]+/).filter(Boolean)
  const candidates = [
    ...words,
    // A bare alif usually stands for a hamza the user did not type.
    ...words.map((word) => word.replaceAll(String(ALIF), String(HAMZA))),
    ...[query, query.toLowerCase()].map((value) => transliterateReverse(value).replace(/[^ء-ي]/g, '')),
    transliterateReverse(foldRomanisedDigraphs(query)).replace(/[^ء-ي]/g, ''),
  ]

  const phrase = options.language ? spacedWords(normalizedQuery) : ''
  function rank(verb: DisplayVerb, translation: string): number {
    // Whole-word meanings come first because "form" also reads as the root فرم.
    if (phrase && spacedWords(translation).includes(phrase)) return 0
    if (candidates.includes(verb.root.text)) return 1
    if (formMatches.has(verb)) return 2
    return 3
  }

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
      const translation = normalizeQuery(options.gloss(verb.id) ?? '')
      const group = rank(verb, translation)
      return {
        verb,
        group,
        // Form matches rank by frequency alone. So does a query without Arabic letters, whose distance to a lemma is
        // only the lemma's length.
        distance: group === 2 || words.length === 0 ? 0 : wordDistance(normalizedQuery, normalizeQuery(verb.lemma)),
        translation,
      }
    })
    .toSorted(
      (a, b) =>
        a.group - b.group ||
        a.distance - b.distance ||
        frequencyRank(a.verb) - frequencyRank(b.verb) ||
        a.verb.root.text.localeCompare(b.verb.root.text) ||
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

function spacedWords(value: string): string {
  const words = value.match(/[\p{L}\p{N}]+/gu)
  return words ? ` ${words.join(' ')} ` : ''
}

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
