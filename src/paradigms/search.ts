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
      const group = candidates.includes(verb.root.text) ? 0 : formMatches.has(verb) ? 1 : 2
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
