import { transliterate, transliterateReverse } from '@pacote/buckwalter'
import { memoize } from '@pacote/memoize'
import rawVerbs from '../data/roots.json'
import verbFrequency from '../data/verb-frequency.json'
import { clamp, parseInteger, toRoman } from '../primitives/numbers'
import { conjugatePast } from './active/past'
import type { FormIPattern } from './form-i-vowels'
import { analyzeRoot } from './roots'
import { ALL_TENSES, type VerbParadigm } from './tense'
import { tokenize } from './tokens'
import type {
  AllowedFormForRoot,
  DisplayVerb,
  DisplayVerbForRootAndForm,
  MasdarPattern,
  Passive,
  Preposition,
  QuadriliteralForm,
  QuadriliteralRootTokens,
  Root,
  RootLength,
  RootText,
  TriliteralDisplayVerb,
  TriliteralForm,
  TriliteralFormIVerb,
  TriliteralRootTokens,
  Valency,
  Verb,
  VerbBase,
} from './verb-types'
import { FORMS, isTriliteralFormIVerb, QUADRILITERAL_FORMS } from './verb-types'

export type {
  AllowedFormForRoot,
  DisplayVerb,
  FormIVerb,
  MasdarPattern,
  NonFormIVerb,
  Passive,
  QuadriliteralForm,
  QuadriliteralVerb,
  TriliteralDisplayVerb,
  TriliteralForm,
  TriliteralFormIVerb,
  Valency,
  Verb,
} from './verb-types'
export { FORMS, isQuadriliteralVerb, isTriliteralFormIVerb, MASDAR_PATTERNS, QUADRILITERAL_FORMS } from './verb-types'

export const KWN_SISTERS_IDS = new Set([
  'brH-1',
  'byt-1',
  'DHy-4',
  'dwm-1',
  'fkk-7',
  'kwn-1',
  'lys-1',
  'msw-4',
  'SbH-4',
  'Syr-1',
  'Zll-1',
  'zyl-1',
  "ft'-1",
])
export const ZNN_SISTERS_IDS = new Set([
  'dry-1',
  'Elm-1',
  'Hsb-1-i-a',
  'lfw-4',
  'wjd-1',
  'xyl-1',
  'Znn-1',
  "r'y-1",
  'Edd-1',
  'jEl-1',
  'Syr-2',
  'trk-1',
  "'x*-8",
])

interface RawVerb {
  root: string
  form: TriliteralForm
  vowels?: FormIPattern
  retainsInitialWaw?: boolean
  contractedImperative?: boolean
  hamzaElision?: boolean
  passive?: Passive
  masdars?: readonly MasdarPattern[]
  lexicalMasdars?: readonly string[]
  lexicalActiveParticiple?: string
  lexicalPassiveParticiple?: string
  valency?: readonly Valency[]
  prepositions?: readonly Preposition[]
}

type VerbRoot = Root<TriliteralRootTokens> | Root<QuadriliteralRootTokens>

const rootData = memoize(
  (text: string) => text,
  (text: string): VerbRoot => {
    const tokens = tokenize(text)
    if (tokens.length !== text.length || (tokens.length !== 3 && tokens.length !== 4))
      throw new Error(`Unsupported root length ${tokens.length} for ${text}`)
    return { text, tokens, ...analyzeRoot(tokens) } as VerbRoot
  },
  { capacity: 10000 },
)

function isQuadriliteralRoot(root: string): root is RootText<4> {
  return root.length === 4
}

function hasFourRadicals(root: VerbRoot): root is Root<QuadriliteralRootTokens> {
  return root.tokens.length === 4
}

export function isTriliteralFormIDisplayVerb(verb: DisplayVerb): verb is TriliteralDisplayVerb<1> {
  return verb.form === 1 && verb.root.tokens.length === 3
}

function isFormIVerbInput(verb: Verb): verb is TriliteralFormIVerb {
  return verb.form === 1 && 'vowels' in verb
}

function buildFormIPatternsByRoot(raw: readonly RawVerb[]): Map<string, readonly FormIPattern[]> {
  const byRoot = new Map<string, FormIPattern[]>()
  for (const entry of raw) {
    if (entry.form !== 1 || entry.root.length !== 3) continue
    const patterns = byRoot.get(entry.root) ?? []
    patterns.push(entry.vowels ?? 'a-a')
    byRoot.set(entry.root, patterns)
  }
  for (const patterns of byRoot.values()) patterns.sort()
  return byRoot
}

// Roots with a single Form I row keep the bare `<root>-1` id for that row's vowels. A root with two or
// more gets no bare id at all: every reading is `<root>-1-<vowels>`, ordered alphabetically, and the
// alphabetically-first reading is what a stale bare-id lookup resolves to. A root with no Form I row at
// all (a fully synthetic build) treats the default `a-a` reading as bare; any other synthesized vowel
// pattern must be suffixed too, or two different synthetic readings collide on the same id.
const formIPatternsByRoot = buildFormIPatternsByRoot(rawVerbs as RawVerb[])

function formIVerbId(rootId: string, vowels: FormIPattern): string {
  const patterns = formIPatternsByRoot.get(rootId) ?? []
  const isBareReading = patterns.length === 1 ? patterns[0] === vowels : patterns.length === 0 && vowels === 'a-a'
  return isBareReading ? `${rootId}-1` : `${rootId}-1-${vowels}`
}

function buildDisplayVerb<T extends Verb>(verb: T, synthetic?: true): VerbBase<T> {
  const rootId = transliterate(verb.root.text)
  let lemma: string | undefined
  return {
    ...verb,
    id: isFormIVerbInput(verb) ? formIVerbId(rootId, verb.vowels) : `${rootId}-${verb.form}`,
    get lemma() {
      lemma ??= String(conjugatePast(verb)['3ms'][0])
      return lemma
    },
    rootId,
    synthetic,
  }
}

function parseRawVerb(raw: RawVerb): DisplayVerb {
  const root = rootData(transliterateReverse(raw.root))

  if (hasFourRadicals(root)) {
    if (!QUADRILITERAL_FORMS.includes(raw.form as QuadriliteralForm))
      throw new Error(`Quadriliteral root ${root.text} cannot use Form ${raw.form}`)

    return buildDisplayVerb({
      ...raw,
      root,
      form: raw.form as QuadriliteralForm,
      valency: raw.valency ?? [],
    })
  }

  if (raw.form === 1) {
    return buildDisplayVerb({
      ...raw,
      root,
      form: 1,
      vowels: raw.vowels ?? 'a-a',
      valency: raw.valency ?? [],
    })
  }

  return buildDisplayVerb({
    ...raw,
    root,
    form: raw.form as Exclude<TriliteralForm, 1>,
    valency: raw.valency ?? [],
  })
}

export function formsForRoot<Root extends string>(root: Root): readonly AllowedFormForRoot<Root>[] {
  return (isQuadriliteralRoot(root) ? QUADRILITERAL_FORMS : FORMS) as readonly AllowedFormForRoot<Root>[]
}

export function formatFormLabel<Root extends string>(form: AllowedFormForRoot<Root>, root: Root): string {
  return isQuadriliteralRoot(root) ? `${toRoman(form)}q` : toRoman(form)
}

export const verbs: DisplayVerb[] = (rawVerbs as RawVerb[]).map(parseRawVerb)

const FREQUENCY_RANK = new Map(verbFrequency.map((id, rank) => [id, rank]))

export function frequencyRank(verb: DisplayVerb): number {
  return FREQUENCY_RANK.get(verb.id) ?? verbFrequency.length
}

export function findVerbsByRoot(query: string): readonly DisplayVerb[] {
  return verbs.filter((verb) => verb.root.text === query)
}

export function findVerbsByRootPrefix(prefix: string): readonly DisplayVerb[] {
  return verbs.filter((verb) => verb.root.text.startsWith(prefix))
}

export function getVerbById(id: string): DisplayVerb | undefined {
  const [rootId, formText, ...patternParts] = id.split('-')
  const root = transliterateReverse(rootId.length < 3 ? 'Srf' : rootId)
  try {
    rootData(root)
  } catch {
    return undefined
  }
  const maxForm = formsForRoot(root).at(-1) ?? 1
  const form = clamp(parseInteger(formText, 1), 1, maxForm) as TriliteralForm
  const pattern = patternParts.length > 0 ? (patternParts.join('-') as FormIPattern) : undefined

  if (isQuadriliteralRoot(root)) return getVerb(root, form as QuadriliteralForm)
  if (form === 1) return getVerb(root, 1, pattern)
  return getVerb(root, form as Exclude<TriliteralForm, 1>)
}

function findVerb<Root extends string, Form extends AllowedFormForRoot<Root>>(
  root: Root,
  form: Form,
  pattern?: FormIPattern,
): DisplayVerbForRootAndForm<Root, Form> | undefined {
  const rootId = /[\u0600-\u06ff]/.test(root) ? transliterate(root) : root
  const formIPattern =
    form === 1 && pattern == null && (formIPatternsByRoot.get(rootId)?.length ?? 0) > 1
      ? formIPatternsByRoot.get(rootId)?.[0]
      : pattern

  return verbs.find((entry) => {
    if (entry.root.text !== String(root) && entry.rootId !== root) return false
    if (entry.form !== form) return false
    return form !== 1 || formIPattern == null || (isTriliteralFormIDisplayVerb(entry) && entry.vowels === formIPattern)
  }) as DisplayVerbForRootAndForm<Root, Form> | undefined
}

export function getVerb<Root extends string, Form extends AllowedFormForRoot<Root>>(
  root: Root,
  form: Form,
  vowels?: RootLength<Root> extends 4 ? never : FormIPattern,
): DisplayVerbForRootAndForm<Root, Form>
export function getVerb(root: string, form: TriliteralForm, vowels?: FormIPattern): DisplayVerb {
  const existingVerb = findVerb(root, form, vowels)
  if (existingVerb) return existingVerb

  return synthesizeVerb(transliterateReverse(root), form, vowels)
}

function synthesizeVerb<Root extends string, Form extends AllowedFormForRoot<Root>>(
  text: Root,
  form: Form,
  vowels?: FormIPattern,
): DisplayVerb {
  const root = rootData(text)

  if (hasFourRadicals(root)) {
    return buildDisplayVerb(
      {
        root,
        form: clamp(form, 1, 4) as QuadriliteralForm,
      },
      true,
    )
  }

  // No attested Form VII or IX verb has a personal passive (VII is reflexive, IX intransitive).
  const passive = [7, 9].includes(form) ? 'impersonal' : undefined
  return buildDisplayVerb(form === 1 ? { root, form, vowels: vowels ?? 'a-a', passive } : { root, form, passive }, true)
}

const ALL_PARADIGMS: readonly VerbParadigm[] = [...ALL_TENSES, 'active.participle', 'passive.participle', 'masdar']

export function getAvailableParadigms(verb: Verb): VerbParadigm[] {
  if (isTriliteralFormIVerb(verb) && verb.root.text === 'ليس') return ['active.past']
  if (isTriliteralFormIVerb(verb) && verb.root.text === 'زيل')
    return [
      'active.past',
      'active.present.indicative',
      'active.present.subjunctive',
      'active.present.jussive',
      'active.future',
    ]

  return ALL_PARADIGMS.filter((paradigm) => !(paradigm.startsWith('passive') && verb.passive === 'none'))
}
