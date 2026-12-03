import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve as resolvePath } from 'node:path'
import { gunzipSync } from 'node:zlib'

const BASE_URL = 'https://hanswehr.app/dict/'
const CACHE_DIR = '.caches/hanswehr'

export interface LexiconEntry {
  roman: string
  lemma: string
  translit: string
  gloss: string
}

interface RawEntry {
  searchableRoots?: string[]
  forms?: Array<{
    text: string | null
    form: string
    transliteration: string
    translation: { text: string }
  }>
  nouns?: Array<{ text: string }>
}

async function fetchOk(url: string): Promise<Response> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Hans Wehr HTTP ${response.status}: ${url}`)
  return response
}

// The site ships its whole dictionary as one content-hashed file, so the cache never goes stale:
// a new release has a new name.
async function loadDataset(): Promise<RawEntry[]> {
  const manifest = (await (await fetchOk(`${BASE_URL}manifest.json`)).json()) as { url_gz: string }
  const cachePath = resolvePath(process.cwd(), CACHE_DIR, manifest.url_gz)
  if (!existsSync(cachePath)) {
    const body = Buffer.from(await (await fetchOk(`${BASE_URL}${manifest.url_gz}`)).arrayBuffer())
    mkdirSync(resolvePath(process.cwd(), CACHE_DIR), { recursive: true })
    writeFileSync(cachePath, body)
  }
  return JSON.parse(gunzipSync(readFileSync(cachePath)).toString('utf8')) as RawEntry[]
}

// Hans Wehr files a hamzated root under its alif, so أدم is searchable as ادم.
function foldHamza(root: string): string {
  return root.replaceAll(/[أإآ]/gu, 'ا')
}

function plainText(html: string): string {
  return html
    .replaceAll(/<[^>]*>/g, '')
    .replaceAll('‎', '')
    .replaceAll(/\s+/g, ' ')
    .trim()
}

// Hans Wehr opens a verb's sense list with its verbal nouns in parentheses, each romanised and,
// past the first, preceded by its unvocalised Arabic: (sail, سيلان sayalān).
export function masdarsInGloss(gloss: string): string[] {
  return [...gloss.replaceAll('‎', '').matchAll(/\(([^)]*)\)/g)].flatMap(([, group]) =>
    group.split(/[\s,]+/).filter((token) => /^[a-zāīūḥḏṯṣḍṭẓġḵš‘’]{2,}$/u.test(token)),
  )
}

const ROMAN_CONSONANTS: Record<string, string> = {
  b: 'b',
  t: 't',
  v: 'ṯ',
  j: 'j',
  H: 'ḥ',
  x: 'ḵ',
  d: 'd',
  '*': 'ḏ',
  r: 'r',
  z: 'z',
  s: 's',
  $: 'š',
  S: 'ṣ',
  D: 'ḍ',
  T: 'ṭ',
  Z: 'ẓ',
  E: '‘',
  g: 'ġ',
  f: 'f',
  q: 'q',
  k: 'k',
  l: 'l',
  m: 'm',
  n: 'n',
  h: 'h',
  w: 'w',
  y: 'y',
  "'": '’',
  '>': '’',
  '<': '’',
  '&': '’',
  '}': '’',
}

// Hans Wehr's romanisation: long vowels with a macron, aw and ay before a sukun as the diphthongs
// au and ai, no word-initial hamza, and no tā’ marbūṭa or tanwīn.
export function toHansWehrRoman(buckwalter: string): string {
  const letters = [...buckwalter]
  let roman = ''
  for (let i = 0; i < letters.length; i++) {
    const [letter, next, afterNext] = [letters[i], letters[i + 1], letters[i + 2]]
    const isVowel = (value?: string) => value !== undefined && 'aiuA'.includes(value)
    if (letter === 'a' && (next === 'A' || next === 'Y')) {
      roman += 'ā'
      i++
    } else if (letter === 'a' && (next === 'w' || next === 'y') && (afterNext === 'o' || afterNext === undefined)) {
      roman += next === 'w' ? 'au' : 'ai'
      i++
    } else if ((letter === 'u' && next === 'w') || (letter === 'i' && next === 'y')) {
      // The data writes a shadda after its vowel, so يَّة arrives as iya~p: Hans Wehr's īya.
      if (isVowel(afterNext) && letters[i + 3] === '~') {
        roman += `${letter === 'u' ? 'ū' : 'ī'}${next}${afterNext === 'A' ? 'ā' : afterNext}`
        i += 3
        continue
      }
      if (isVowel(afterNext)) {
        roman += letter
        continue
      }
      // A doubled glide is written as the long vowel plus the glide: عُلُوّ ‘ulūw.
      roman += (letter === 'u' ? 'ū' : 'ī') + (afterNext === '~' ? next : '')
      i += afterNext === '~' ? 2 : 1
    } else if ('aiu'.includes(letter)) roman += letter
    // The shadda follows its consonant's vowel, so it doubles the consonant behind that vowel.
    else if (letter === '~') roman = roman.replace(/([^aiuāīū])([aiuāīū]?)$/u, '$1$1$2')
    else if (letter === '|') roman += i === 0 ? 'ā' : '’ā'
    else if (letter === '`' || (letter === 'A' && i > 0)) roman += 'ā'
    else if (">'<".includes(letter) && i === 0) continue
    else roman += ROMAN_CONSONANTS[letter] ?? ''
  }
  return roman
}

// Parsing the dictionary takes a tenth of a second, so a sweep over many roots loads it once.
export async function loadHansWehr(): Promise<(arabicRoot: string) => { forms: LexiconEntry[]; nouns: string[] }> {
  const dataset = await loadDataset()
  return (arabicRoot) => {
    const entries = dataset.filter((entry) => entry.searchableRoots?.includes(foldHamza(arabicRoot)))
    return {
      forms: entries
        .flatMap((entry) => entry.forms ?? [])
        .map((form) => ({
          roman: form.form,
          lemma: (form.text ?? '').normalize('NFC'),
          translit: form.transliteration,
          gloss: plainText(form.translation.text),
        })),
      nouns: entries
        .flatMap((entry) => entry.nouns ?? [])
        .map((noun) => noun.text.replaceAll('ھ', 'ه').normalize('NFC')),
    }
  }
}

export async function lookupRoot(arabicRoot: string): Promise<LexiconEntry[]> {
  return (await loadHansWehr())(arabicRoot).forms
}

function letters(word: string): Array<{ base: string; marks: string[] }> {
  return Array.from(
    word
      .normalize('NFD')
      .replaceAll('ـ', '')
      .matchAll(/(\P{M})(\p{M}*)/gu),
    ([, base, marks]) => ({
      base,
      marks: [...marks],
    }),
  )
}

// Hans Wehr vocalises only partly (no fatha before alif, often no sukun), so a fully vocalised
// form matches when it has the same letters and carries every mark Hans Wehr writes.
export function matchesNoun(form: string, noun: string): boolean {
  const [ours, theirs] = [letters(form), letters(noun)]
  return (
    ours.length === theirs.length &&
    theirs.every(
      (letter, index) =>
        letter.base === ours[index].base && letter.marks.every((mark) => ours[index].marks.includes(mark)),
    )
  )
}
