/**
 * Checks every verb's maṣdars and participles against the nouns Hans Wehr lists for the root.
 * Wiktionary cannot serve as the check: add:verb copied lexical maṣdars from it.
 *
 * Usage:
 *   npm run debug:nominals -- [--root ROOT]
 *
 * --root ROOT  Only check verbs with this Buckwalter root (e.g. ktb)
 *
 * Only lexical nominals (lexicalMasdars, lexicalActiveParticiple, lexicalPassiveParticiple) are
 * listed one by one: they are typed in by hand, where misspellings live. Nominals derived from a
 * pattern are only counted, since the verb tests cover the rules and Hans Wehr's nouns of place
 * (مَفْعَل) and homographs (حَبّ beside حُبّ) make their near misses noise.
 *
 * listed    Hans Wehr lists it (its partial vocalisation agrees), or a Form I maṣdar sits in the entry's brackets
 * vowels    Hans Wehr lists the same letters with other vowels: a vowel error on one side
 * near      one letter from a noun Hans Wehr lists: the likeliest misspellings
 * unlisted  nothing close; Hans Wehr leaves out many maṣdars and participles
 */

import { transliterate, transliterateReverse } from '@pacote/buckwalter'
import { deriveMasdar } from '../src/paradigms/nominal/masdar.ts'
import { deriveActiveParticiple, derivePassiveParticiple } from '../src/paradigms/nominal/participle.ts'
import { type DisplayVerb, getAvailableParadigms, verbs } from '../src/paradigms/verbs.ts'
import { wordDistance } from '../src/primitives/strings.ts'
import { loadHansWehr, masdarsInGloss, matchesNoun, toHansWehrRoman } from './lib/hanswehr.mts'

const args = process.argv.slice(2)
const rootFilter = args.includes('--root') ? args[args.indexOf('--root') + 1] : undefined
const strip = (word: string) => word.normalize('NFD').replaceAll(/\p{M}|ـ/gu, '')
const arabic = (buckwalter: string) => transliterateReverse(buckwalter).normalize('NFC')

type Kind = 'masdar' | 'active.participle' | 'passive.participle'
const statuses = ['listed', 'vowels', 'near', 'unlisted'] as const
const counts = new Map<string, Record<string, number>>()

function nominalsOf(verb: DisplayVerb): Array<{ kind: Kind; form: string; lexical: boolean }> {
  const available = new Set(getAvailableParadigms(verb))
  const lexicalMasdars = new Set((verb.lexicalMasdars ?? []).map(arabic))
  return [
    ...(available.has('masdar')
      ? deriveMasdar(verb).map((word) => ({
          kind: 'masdar' as const,
          form: String(word),
          lexical: lexicalMasdars.has(String(word)),
        }))
      : []),
    ...(available.has('active.participle')
      ? [
          {
            kind: 'active.participle' as const,
            form: String(deriveActiveParticiple(verb)),
            lexical: 'lexicalActiveParticiple' in verb && verb.lexicalActiveParticiple !== undefined,
          },
        ]
      : []),
    ...(available.has('passive.participle')
      ? [
          {
            kind: 'passive.participle' as const,
            form: String(derivePassiveParticiple(verb)),
            lexical: verb.lexicalPassiveParticiple !== undefined,
          },
        ]
      : []),
  ]
}

const lookup = await loadHansWehr()
const byRoot = Map.groupBy(rootFilter ? verbs.filter((v) => v.rootId === rootFilter) : verbs, (verb) => verb.root.text)

for (const [root, rootVerbs] of byRoot) {
  const { forms, nouns: allNouns } = lookup(root)
  const ours = rootVerbs.flatMap(nominalsOf).map(({ form }) => form)
  // A noun one of the root's own nominals already accounts for (the active participle beside the
  // passive one, another verb's maṣdar) says nothing about this form.
  const nouns = allNouns.filter((noun) => !ours.some((form) => matchesNoun(form, noun)))

  for (const verb of rootVerbs) {
    const bracketed =
      verb.form === 1
        ? forms.filter((entry) => entry.roman === 'I').flatMap((entry) => masdarsInGloss(entry.gloss))
        : []

    for (const { kind, form, lexical } of nominalsOf(verb)) {
      const sameLetters = nouns.filter((noun) => strip(noun) === strip(form))
      const near = nouns.filter((noun) => wordDistance(strip(noun), strip(form)) === 1)
      const status =
        allNouns.some((noun) => matchesNoun(form, noun)) ||
        (kind === 'masdar' && bracketed.includes(toHansWehrRoman(transliterate(form))))
          ? 'listed'
          : sameLetters.length > 0
            ? 'vowels'
            : near.length > 0
              ? 'near'
              : 'unlisted'

      const key = `${lexical ? 'lexical' : 'derived'} ${kind}`
      const row = counts.get(key) ?? Object.fromEntries(statuses.map((s) => [s, 0]))
      row[status]++
      counts.set(key, row)

      if (lexical && status !== 'listed')
        console.log(
          `${status.padEnd(8)} ${kind.padEnd(19)} ${verb.id.padEnd(10)} ${form.padEnd(14)} ${(status === 'vowels' ? sameLetters : near).join('، ')}`,
        )
    }
  }
}

console.log(`\nSUMMARY${' '.repeat(21)}${statuses.map((s) => s.padStart(9)).join('')}`)
for (const [key, row] of [...counts].toSorted(([a], [b]) => a.localeCompare(b)))
  console.log(`${key.padEnd(28)}${statuses.map((s) => String(row[s]).padStart(9)).join('')}`)
