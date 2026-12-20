import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve as resolvePath } from 'node:path'
import { conjugate } from '../../src/paradigms/conjugation'
import { DAMMA, FATHA, KASRA, SHADDA, SUKOON } from '../../src/paradigms/tokens'
import { type DisplayVerb, formatFormLabel, isTriliteralFormIDisplayVerb, verbs } from '../../src/paradigms/verbs'
import type { NominalSet, ParsedParadigms, PronounId, VerbParadigm } from './paradigms.mts'

// ElixirFM tags every form positionally: V, aspect, mood, voice, then person, gender and number at
// indices 5–7 — VP-A-3MS--, VIJA-3FP--, VCJ---MS--. Reading those positions replaces the prefix and
// suffix tables this file used to keep, and gives one flat key space shared with the inflection rows.
// Aspect and mood together — the perfective leaves the mood position empty.
const TAG_ASPECT_MOOD: Record<VerbParadigm, string> = {
  'active past': 'P-',
  'active present indicative': 'II',
  'active present subjunctive': 'IS',
  'active present jussive': 'IJ',
  'active imperative': 'CJ',
  'passive past': 'P-',
  'passive present indicative': 'II',
  'passive present subjunctive': 'IS',
  'passive present jussive': 'IJ',
}

// Positions 2–4 of the tag: aspect, mood, voice. The imperative is always active, so it leaves the
// voice position empty rather than carrying an A.
function aspectMoodVoice(paradigm: VerbParadigm): string {
  if (paradigm === 'active imperative') return `${TAG_ASPECT_MOOD[paradigm]}-`
  return `${TAG_ASPECT_MOOD[paradigm]}${paradigm.startsWith('active') ? 'A' : 'P'}`
}

const PARADIGM_BY_ASPECT_MOOD_VOICE = new Map<string, VerbParadigm>(
  (Object.keys(TAG_ASPECT_MOOD) as VerbParadigm[]).map((paradigm) => [aspectMoodVoice(paradigm), paradigm]),
)

// The imperative carries no person, and ElixirFM inflects a first-person gender and a second-person
// feminine dual that Muṣarrif has no pronoun for — those tags simply have no reading here.
const PGN_BY_PRONOUN: Record<PronounId, string> = {
  '1s': '1MS',
  '2ms': '2MS',
  '2fs': '2FS',
  '3ms': '3MS',
  '3fs': '3FS',
  '2d': '2MD',
  '3md': '3MD',
  '3fd': '3FD',
  '1p': '1MP',
  '2mp': '2MP',
  '2fp': '2FP',
  '3mp': '3MP',
  '3fp': '3FP',
}

const PRONOUN_BY_PGN = new Map<string, PronounId>(
  Object.entries(PGN_BY_PRONOUN).map(([pronounId, pgn]) => [pgn, pronounId as PronounId]),
)

export function toTag(paradigm: VerbParadigm, pronounId: PronounId): string | undefined {
  const pgn = PGN_BY_PRONOUN[pronounId]
  if (paradigm === 'active imperative') {
    return pgn.startsWith('2') ? `V${aspectMoodVoice(paradigm)}--${pgn.slice(1)}--` : undefined
  }
  return `V${aspectMoodVoice(paradigm)}-${pgn}--`
}

export function fromTag(tag: string): { paradigm: VerbParadigm; pronounId: PronounId } | undefined {
  const paradigm = tag.startsWith('V') ? PARADIGM_BY_ASPECT_MOOD_VOICE.get(tag.slice(1, 4)) : undefined
  if (!paradigm) return undefined
  const pronounId = PRONOUN_BY_PGN.get(paradigm === 'active imperative' ? `2${tag.slice(6, 8)}` : tag.slice(5, 8))
  return pronounId && { paradigm, pronounId }
}

function getCell(block: string, klass: string): string | undefined {
  const match = new RegExp(`<td class="${klass}"[^>]*>([^<]+)</td>`).exec(block)
  return match?.[1]?.trim().normalize('NFC')
}

function addConjugation(
  paradigms: ParsedParadigms['paradigms'],
  paradigm: VerbParadigm,
  pronounId: PronounId,
  value: string,
): void {
  const bucket = paradigms[paradigm] ?? {}
  if (!(pronounId in bucket)) bucket[pronounId] = [value]
  paradigms[paradigm] = bucket
}

function parseInflectionRows(html: string): Map<string, string> {
  const forms = new Map<string, string>()
  for (const rowMatch of html.matchAll(/<tr>(.*?)<\/tr>/gs)) {
    const row = rowMatch[1]
    const tag = getCell(row, 'xtag')
    const orth = getCell(row, 'orth')
    if (!tag || !orth || tag.length <= 2) continue
    forms.set(tag, orth)
  }

  return forms
}

function parseNominals(html: string): NominalSet {
  const nominals: NominalSet = {}
  const masdar: string[] = []
  const seenMasdars = new Set<string>()
  for (const rowMatch of html.matchAll(/<tr>(.*?)<\/tr>/gs)) {
    const row = rowMatch[1]
    const tag = getCell(row, 'xtag')
    const orth = getCell(row, 'orth')
    if (!tag || !orth) continue

    if (tag === 'N---------' && !seenMasdars.has(orth)) {
      seenMasdars.add(orth)
      masdar.push(orth)
      continue
    }
    if (tag === 'A--A------' && !nominals.activeParticiple) {
      nominals.activeParticiple = orth
      continue
    }
    if (tag === 'A--P------' && !nominals.passiveParticiple) {
      nominals.passiveParticiple = orth
    }
  }

  if (masdar.length > 0) nominals.masdar = masdar
  return nominals
}

async function postElixir(params: Record<string, string>, rateMs: number): Promise<string> {
  const requestKey = JSON.stringify(Object.entries(params).toSorted(([left], [right]) => left.localeCompare(right)))
  const cachePath = resolvePath(
    process.cwd(),
    '.caches/elixirfm',
    `${createHash('sha256').update(requestKey).digest('hex')}.html`,
  )
  if (existsSync(cachePath)) return readFileSync(cachePath, 'utf8')

  if (rateMs > 0) await new Promise((resolve) => setTimeout(resolve, rateMs))

  const response = await fetch('https://quest.ms.mff.cuni.cz/cgi-bin/elixir/index.fcgi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const html = await response.text()
  mkdirSync(resolvePath(process.cwd(), '.caches/elixirfm'), { recursive: true })
  writeFileSync(cachePath, html)
  return html
}

export type ResolvedLexeme = [lexemeId: string, entryNum: string, citationForm: string]

function normalizeRoot(root: string): string {
  return root
    .replaceAll(/[^ء-ْ]/gu, '')
    .replaceAll(new RegExp(`(.)${SHADDA}`, 'gu'), '$1$1')
    .replaceAll(/[أإآؤئ]/gu, 'ء')
}

function weakenRoot(root: string): string {
  return normalizeRoot(root).replaceAll(/[وي]/gu, 'و')
}

function rootsOwnedByOtherVerbs(verb: DisplayVerb): ReadonlySet<string> {
  return new Set(
    (verbs as readonly DisplayVerb[])
      .filter((other) => other.id !== verb.id && other.form === verb.form)
      .map((other) => normalizeRoot(other.root.text)),
  )
}

function parseResolvedVerbHtml(
  html: string,
  root: string,
  ownedRoots: ReadonlySet<string>,
): Map<string, ResolvedLexeme[]> {
  const candidates: Array<[formKey: string, entryRoot: string, lexeme: ResolvedLexeme]> = []
  for (const lexemeMatch of html.matchAll(/<table[^>]*class="lexeme"[^>]*>(.*?)<\/table>/gs)) {
    const block = lexemeMatch[1]
    const pos = getCell(block, 'xtag')
    const formKey = getCell(block, 'class')
    const citation = getCell(block, 'orth')
    const entryRoot = getCell(block, 'root')
    const clipMatch = /clip=\((\d+),(\d+)\)/.exec(block)
    if (pos !== 'V' || !formKey || !citation || !entryRoot || !clipMatch) continue
    candidates.push([formKey.replace(/q$/, ''), entryRoot, [clipMatch[1], clipMatch[2], citation]])
  }

  const entries = new Map<string, ResolvedLexeme[]>()
  for (const matches of [
    (entryRoot: string) => normalizeRoot(entryRoot) === normalizeRoot(root),
    (entryRoot: string) => weakenRoot(entryRoot) === weakenRoot(root) && !ownedRoots.has(normalizeRoot(entryRoot)),
  ]) {
    const filled = new Set(entries.keys())
    for (const [formKey, entryRoot, lexeme] of candidates) {
      if (filled.has(formKey) || !matches(entryRoot)) continue
      entries.set(formKey, [...(entries.get(formKey) ?? []), lexeme])
    }
  }

  return entries
}

// ElixirFM writes shadda and short vowels but never sukūn, and its combining-mark order differs
// from Muṣarrif's, so both sides are normalised before they are compared as Arabic.
export function normalizeArabic(form: string): string {
  return form.replaceAll(String(SUKOON), '').normalize('NFC')
}

// A pronoun is only comparable when both sides actually inflect it. Muṣarrif returns an empty
// string for pronouns a paradigm does not fill — an impersonal passive inflects 3ms alone — and
// those are absent rather than wrong, so reporting them as mismatches only manufactures noise.
// ElixirFM cites a lexeme by its stem, without the final case vowel Muṣarrif carries on a lemma, so
// only what precedes that vowel identifies the verb. A stem vowel that still differs after this
// means ElixirFM holds a different verb of the same root and form — كَبَر against Muṣarrif's كَبُرَ.
// NFC orders a short vowel before a shadda, so on a doubled final radical the case vowel is the
// second-to-last character rather than the last (أَصَمَّ ends shadda, not fatḥa).

function withoutCaseVowel(form: string): string {
  return normalizeArabic(form).replace(new RegExp(`[${FATHA}${DAMMA}${KASRA}](${SHADDA}?)$`), '$1')
}

export function isSameLexeme(citation: string, lemma: string): boolean {
  return withoutCaseVowel(citation) === withoutCaseVowel(lemma)
}

// A cell agrees when ElixirFM writes any of its forms (D8).
export function compareForm(musarrif: readonly string[], elixir: string | undefined): 'match' | 'mismatch' | 'skip' {
  if (musarrif.length === 0 || !elixir) return 'skip'
  return musarrif.some((form) => normalizeArabic(form) === normalizeArabic(elixir)) ? 'match' : 'mismatch'
}

async function resolve(
  text: string,
  root: string,
  ownedRoots: ReadonlySet<string>,
  rateMs: number,
): Promise<Map<string, ResolvedLexeme[]>> {
  const html = await postElixir({ code: 'Unicode', mode: 'resolve', submit: 'Resolve', text }, rateMs)
  return parseResolvedVerbHtml(html, root, ownedRoots)
}

export function toFormKey(verb: DisplayVerb): string {
  return formatFormLabel(verb.form, verb.root.text).replace(/q$/, '')
}

// Short vowels and sukūn go, shadda stays: stripping it too would query أم for أَمَّ and resolve a
// two-letter word ElixirFM reads as another root entirely.
function unvocalise(lemma: string): string {
  return lemma.replaceAll(
    /[\u0610-\u061a\u064b-\u0650\u0652-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed]/gu,
    '',
  )
}

// The vocalised lemma is the precise query — صَمَّ resolves to صَمّ "plug", while unvocalised صم
// also matches وَصَم and would pick the wrong lexeme. But ElixirFM only matches its own
// vocalisation, so a lemma it vowels differently (كَبُرَ against its كَبَر) resolves to another form
// of the root or to nothing at all; retrying unvocalised finds the form asked for, and the caller
// compares citation forms to see whether it is the same verb.
const SHORT_VOWEL_LETTERS: Record<string, string> = {
  [String(FATHA)]: 'a',
  [String(KASRA)]: 'i',
  [String(DAMMA)]: 'u',
}

function stemVowelOf(form: string): string | undefined {
  const vowels = [...withoutCaseVowel(form)].filter((char) => char in SHORT_VOWEL_LETTERS)
  return SHORT_VOWEL_LETTERS[vowels.at(-1) ?? '']
}

// A Form I verb fixes its own past and present stem vowels, so a different vowel on either side is a
// different verb even when the citation matches: مَسَّ hides مَسِسْتُ against ElixirFM's مَسَستُ.
// Every other form takes its vowels from the pattern.
export function isSameVowelPattern(verb: DisplayVerb, elixirForms: Map<string, string>): boolean {
  if (!isTriliteralFormIDisplayVerb(verb)) return true
  return (['active.past', 'active.present.indicative'] as const).every((tense) => {
    const musarrif = conjugate(verb, tense)['1s'][0]?.toString()
    const elixir = elixirForms.get(toTag(tense.replaceAll('.', ' ') as VerbParadigm, '1s') as string)
    return !musarrif || !elixir || stemVowelOf(musarrif) === stemVowelOf(elixir)
  })
}

async function pickByPresentVowel(
  candidates: ResolvedLexeme[],
  vowel: string,
  rateMs: number,
): Promise<ResolvedLexeme | undefined> {
  const tag = toTag('active present indicative', '3ms') as string
  for (const [lexemeId, entryNum, citation] of candidates) {
    const forms = await inflectVerb(lexemeId, entryNum, rateMs)
    if (stemVowelOf(forms.get(tag) ?? '') === vowel) return [lexemeId, entryNum, citation]
  }
  return undefined
}

export async function resolveVerb(verb: DisplayVerb, rateMs = 0): Promise<ResolvedLexeme | undefined> {
  const formKey = toFormKey(verb)
  const owned = rootsOwnedByOtherVerbs(verb)
  const vocalised = await resolve(verb.lemma, verb.root.text, owned, rateMs)
  const candidates =
    vocalised.get(formKey) ?? (await resolve(unvocalise(verb.lemma), verb.root.text, owned, rateMs)).get(formKey)
  if (!candidates?.length) return undefined
  if (candidates.length === 1 || !isTriliteralFormIDisplayVerb(verb)) return candidates[0]
  return (await pickByPresentVowel(candidates, verb.vowels.split('-')[1], rateMs)) ?? candidates[0]
}

export async function inflectVerb(lexemeId: string, entryNum: string, rateMs = 0): Promise<Map<string, string>> {
  return parseInflectionRows(
    await postElixir(
      {
        clip: `(${lexemeId},${entryNum})`,
        mode: 'inflect',
        submit: 'Inflect',
        text: 'perfect imperfect active passive imperative',
      },
      rateMs,
    ),
  )
}

async function deriveVerb(lexemeId: string, entryNum: string, rateMs: number): Promise<NominalSet> {
  return parseNominals(
    await postElixir(
      {
        clip: `(${lexemeId},${entryNum})`,
        mode: 'derive',
        submit: 'Derive',
        text: 'verb noun adjective',
      },
      rateMs,
    ),
  )
}

function buildParsedParadigms(rawForms: Map<string, string>, nominals: NominalSet): ParsedParadigms {
  const paradigms: ParsedParadigms['paradigms'] = {}

  for (const [tag, value] of rawForms) {
    const cell = fromTag(tag)
    if (cell) addConjugation(paradigms, cell.paradigm, cell.pronounId, value)
  }

  // ElixirFM writes no sukūn.
  return { nominals, paradigms, matcherOptions: { ignoreSukuns: true } }
}

export interface LexiconEntry {
  pos: string
  phon: string
  orth: string
  pattern: string
  formClass: string
  glosses: string[]
}

function parseLexiconEntries(html: string): LexiconEntry[] {
  const entries: LexiconEntry[] = []
  for (const tableMatch of html.matchAll(/<table[^>]*class="lexeme"[^>]*>(.*?)<\/table>/gs)) {
    const block = tableMatch[1]
    const pos = getCell(block, 'xtag')
    const orth = getCell(block, 'orth')
    if (!pos || !orth) continue
    entries.push({
      pos,
      phon: getCell(block, 'phon') ?? '',
      orth,
      pattern: getCell(block, 'morphs') ?? '',
      formClass: getCell(block, 'class') ?? '',
      glosses: Array.from((getCell(block, 'reflex') ?? '').matchAll(/"([^"]+)"/g)).map((m) => m[1]),
    })
  }
  return entries
}

export async function lookupRoot(arabicRoot: string, rateMs = 0): Promise<LexiconEntry[]> {
  const html = await postElixir(
    { code: 'Unicode', mode: 'lookup', submit: 'Lookup', text: Array.from(arabicRoot).join(' ') },
    rateMs,
  )
  return parseLexiconEntries(html)
}

export async function fetchParadigms(verb: DisplayVerb, rateMs = 0): Promise<ParsedParadigms> {
  const match = await resolveVerb(verb, rateMs)
  if (!match) throw new Error(`ElixirFM entry not found for ${verb.id}`)
  const [lexemeId, entryNum, citation] = match

  if (!isSameLexeme(citation, verb.lemma))
    throw new Error(`ElixirFM holds a different lexeme for ${verb.id}: ${citation} against ${verb.lemma}`)

  return buildParsedParadigms(
    await inflectVerb(lexemeId, entryNum, rateMs),
    await deriveVerb(lexemeId, entryNum, rateMs),
  )
}
