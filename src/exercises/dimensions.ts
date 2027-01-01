import { memoize } from '@pacote/memoize'
import * as v from 'valibot'
import { FORM_I_PATTERNS } from '../paradigms/form-i-vowels'
import { deriveActiveParticiple, derivePassiveParticiple } from '../paradigms/nominal/participle'
import type { PronounId } from '../paradigms/pronouns'
import type { VerbTense } from '../paradigms/tense'
import { applyDiacriticsPreference } from '../paradigms/tokens'
import {
  type DisplayVerb,
  FORMS,
  getAvailableParadigms,
  getVerb,
  type QuadriliteralForm,
  type TriliteralForm,
  verbs,
} from '../paradigms/verbs'
import type { Word } from '../paradigms/word'
import { clamp } from '../primitives/numbers'
import { getSrsRootType, type SrsRootType } from './root-types'
import type { CardConstraints } from './srs-types'

type Level<T extends readonly unknown[]> =
  Exclude<keyof T, keyof (readonly unknown[])> extends `${infer I extends number}` ? I : never

export type TensesLevel = Level<typeof TENSE_POOLS>
export type PronounsLevel = Level<typeof PRONOUN_POOLS>
export type FormsLevel = Level<typeof FORM_POOLS>
export type RootTypesLevel = Level<typeof ROOT_TYPE_POOLS>
export type NominalsLevel = 0 | 1 | 2

export interface DimensionProfile {
  tenses: TensesLevel
  pronouns: PronounsLevel
  forms: FormsLevel
  rootTypes: RootTypesLevel
  nominals: NominalsLevel
}
export type DimensionKey = keyof DimensionProfile

type DimensionWindows = Record<DimensionKey, boolean[]>

export interface DimensionStore {
  profile: DimensionProfile
  windows: DimensionWindows
}

export const DEFAULT_DIMENSION_PROFILE: DimensionProfile = {
  tenses: 0,
  pronouns: 0,
  forms: 0,
  rootTypes: 0,
  nominals: 0,
}

export const DEFAULT_DIMENSION_WINDOWS: DimensionWindows = {
  tenses: [],
  pronouns: [],
  forms: [],
  rootTypes: [],
  nominals: [],
}

export type TenseUnlock = 'presentIndicative' | 'subjunctiveJussive' | 'imperative' | 'passivePast' | 'passivePresent'
export type PronounUnlock = 'singular' | 'plural' | 'dual'
export type NominalUnlock = 'participles' | 'masdar'
export type DimensionUnlock = TenseUnlock | PronounUnlock | TriliteralForm | SrsRootType | NominalUnlock

export interface DimensionChange {
  dimension: DimensionKey
  items: readonly DimensionUnlock[]
}

export function random<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

const T0: VerbTense[] = ['active.past']
const T1: VerbTense[] = [...T0, 'active.present.indicative']
const T2: VerbTense[] = [...T1, 'active.present.subjunctive', 'active.present.jussive']
const T3: VerbTense[] = [...T2, 'active.imperative']
const T4: VerbTense[] = [...T3, 'passive.past']
const T5: VerbTense[] = [...T4, 'passive.present.indicative', 'passive.present.subjunctive', 'passive.present.jussive']
const TENSE_POOLS = [T0, T1, T2, T3, T4, T5] as const

function randomTense(verb: DisplayVerb, tenses: TensesLevel): VerbTense {
  const available = getAvailableParadigms(verb)
  return random(TENSE_POOLS[tenses].filter((tense) => available.includes(tense)))
}

export function tensePool(tenses: TensesLevel): readonly VerbTense[] {
  return [...TENSE_POOLS[tenses]]
}

const P0: PronounId[] = ['3ms']
const P1: PronounId[] = [...P0, '1s', '2ms', '2fs', '3fs']
const P2: PronounId[] = [...P1, '1p', '2mp', '2fp', '3mp', '3fp']
const P3: PronounId[] = [...P2, '2d', '3md', '3fd']
const PRONOUN_POOLS = [P0, P1, P2, P3] as const

export function pronounPool(pronouns: PronounsLevel): readonly PronounId[] {
  return PRONOUN_POOLS[pronouns]
}

function randomPronoun(verb: DisplayVerb, tense: VerbTense, pronouns: PronounsLevel): PronounId {
  if (tense === 'active.imperative') {
    const imperativePool = PRONOUN_POOLS[pronouns].filter((p) => p.startsWith('2'))
    return imperativePool.length > 0 ? random(imperativePool) : '2ms'
  }
  if (tense.startsWith('passive') && verb.passive === 'impersonal') return '3ms'
  return random(PRONOUN_POOLS[pronouns])
}

export function randomConjugation(
  verb: DisplayVerb,
  profile: DimensionProfile,
  constraints?: CardConstraints,
): { tense: VerbTense; pronoun: PronounId } {
  const tense = constraints?.tense ?? randomTense(verb, profile.tenses)
  const pronoun = constraints?.pronoun ?? randomPronoun(verb, tense, profile.pronouns)
  return { tense, pronoun: normalizeExercisePronoun(verb, tense, pronoun) }
}

function normalizeExercisePronoun(verb: DisplayVerb, tense: VerbTense, pronoun: PronounId): PronounId {
  if (tense === 'active.imperative' && !pronoun.startsWith('2')) return '2ms'
  if (tense.startsWith('passive') && verb.passive === 'impersonal') return '3ms'
  return pronoun
}

const F0: TriliteralForm[] = [1]
const F1: TriliteralForm[] = [...F0, 2]
const F2: TriliteralForm[] = [...F1, 3]
const F3: TriliteralForm[] = [...F2, 4]
const F4: TriliteralForm[] = [...F3, 5]
const F5: TriliteralForm[] = [...F4, 6]
const F6: TriliteralForm[] = [...F5, 7]
const F7: TriliteralForm[] = [...F6, 8]
const F8: TriliteralForm[] = [...F7, 9]
const F9: TriliteralForm[] = [...F8, 10]
const FORM_POOLS = [F0, F1, F2, F3, F4, F5, F6, F7, F8, F9] as const

export function formPool(forms: FormsLevel): readonly TriliteralForm[] {
  return FORM_POOLS[forms]
}

const R0: SrsRootType[] = ['sound']
const R1: SrsRootType[] = [...R0, 'doubled']
const R2: SrsRootType[] = [...R1, 'assimilated']
const R3: SrsRootType[] = [...R2, 'hollow']
const R4: SrsRootType[] = [...R3, 'defective']
const R5: SrsRootType[] = [...R4, 'hamzated']
const ROOT_TYPE_POOLS = [R0, R1, R2, R3, R4, R5] as const

const NOMINAL_UNLOCKS = ['participles', 'masdar'] as const satisfies readonly NominalUnlock[]

export const MAX_LEVELS = {
  tenses: (TENSE_POOLS.length - 1) as TensesLevel,
  pronouns: (PRONOUN_POOLS.length - 1) as PronounsLevel,
  forms: (FORM_POOLS.length - 1) as FormsLevel,
  rootTypes: (ROOT_TYPE_POOLS.length - 1) as RootTypesLevel,
  nominals: NOMINAL_UNLOCKS.length as NominalsLevel,
} satisfies Record<DimensionKey, number>

const integerBetween = (min: number, max: number) =>
  v.pipe(v.number(), v.integer(), v.toMinValue(min), v.toMaxValue(max))

const BooleanArray = v.array(v.boolean())

export const DimensionStore = v.fallback(
  v.object({
    profile: v.fallback(
      v.object({
        tenses: v.fallback(integerBetween(0, MAX_LEVELS.tenses), 0),
        pronouns: v.fallback(integerBetween(0, MAX_LEVELS.pronouns), 0),
        forms: v.fallback(integerBetween(0, MAX_LEVELS.forms), 0),
        rootTypes: v.fallback(integerBetween(0, MAX_LEVELS.rootTypes), 0),
        nominals: v.fallback(integerBetween(0, MAX_LEVELS.nominals), 0),
      }),
      DEFAULT_DIMENSION_PROFILE,
    ),
    windows: v.fallback(
      v.object({
        tenses: v.fallback(BooleanArray, []),
        pronouns: v.fallback(BooleanArray, []),
        forms: v.fallback(BooleanArray, []),
        rootTypes: v.fallback(BooleanArray, []),
        nominals: v.fallback(BooleanArray, []),
      }),
      DEFAULT_DIMENSION_WINDOWS,
    ),
  }),
  {
    profile: DEFAULT_DIMENSION_PROFILE,
    windows: DEFAULT_DIMENSION_WINDOWS,
  },
)

const DIMENSIONS = ['tenses', 'pronouns', 'forms', 'rootTypes', 'nominals'] as const

// Level 0 unlocks nothing, so level n unlocks the item at index n - 1.
const DIMENSION_UNLOCKS: {
  tenses: readonly TenseUnlock[]
  pronouns: readonly PronounUnlock[]
  forms: readonly TriliteralForm[]
  rootTypes: readonly SrsRootType[]
  nominals: readonly NominalUnlock[]
} = {
  tenses: ['presentIndicative', 'subjunctiveJussive', 'imperative', 'passivePast', 'passivePresent'],
  pronouns: ['singular', 'plural', 'dual'],
  forms: [2, 3, 4, 5, 6, 7, 8, 9, 10],
  rootTypes: ['doubled', 'assimilated', 'hollow', 'defective', 'hamzated'],
  nominals: NOMINAL_UNLOCKS,
}

export function rootTypesPool(level: RootTypesLevel): readonly SrsRootType[] {
  return ROOT_TYPE_POOLS[level]
}

export const hasVerb = memoize(
  ({ rootType, form, tense }: CardConstraints) => [rootType, form, tense].join(':'),
  ({ rootType, form, tense }: CardConstraints): boolean =>
    verbs.some(
      (verb) =>
        verb.root.tokens.length === 3 &&
        (rootType == null || getSrsRootType(verb.root.text) === rootType) &&
        (form == null || verb.form === form) &&
        (tense == null || getAvailableParadigms(verb).includes(tense)),
    ),
)

const NOMINAL_EXCLUDED_VERB_IDS = new Set(['lys-1'])

function randomVerbFromPool(
  profile: DimensionProfile,
  constraints?: CardConstraints,
  excludedVerbIds?: ReadonlySet<string>,
): DisplayVerb {
  const triliterals = verbs.filter(
    (verb) =>
      verb.root.tokens.length === 3 &&
      (excludedVerbIds == null || !excludedVerbIds.has(verb.id)) &&
      (constraints?.tense == null || getAvailableParadigms(verb).includes(constraints.tense)),
  )
  const availableForms = formPool(profile.forms)
  const availableRootTypes = rootTypesPool(profile.rootTypes)
  let pool = triliterals.filter(
    ({ root, form }) => availableForms.includes(form) && availableRootTypes.includes(getSrsRootType(root.text)),
  )
  if (constraints?.form) pool = pool.filter((v) => v.form === constraints.form)
  if (constraints?.rootType) pool = pool.filter((v) => getSrsRootType(v.root.text) === constraints.rootType)
  return random(pool.length > 0 ? pool : triliterals)
}

export function randomVerb(profile: DimensionProfile, constraints?: CardConstraints): DisplayVerb {
  return randomVerbFromPool(profile, constraints)
}

export function randomNominalVerb(profile: DimensionProfile, constraints?: CardConstraints): DisplayVerb {
  return randomVerbFromPool(profile, constraints, NOMINAL_EXCLUDED_VERB_IDS)
}

export function randomParticiple(verb: DisplayVerb): { kind: 'active' | 'passive'; participle: string } {
  const passive = String(derivePassiveParticiple(verb))
  const kind = passive ? random(['active', 'passive'] as const) : 'active'
  return { kind, participle: kind === 'active' ? String(deriveActiveParticiple(verb)) : passive }
}

export function randomGeneratedVerb(root: string, form: TriliteralForm = random(FORMS)): DisplayVerb {
  if (root.length === 4) return getVerb(root, clamp(form, 1, 4) as QuadriliteralForm)
  if (form === 1) return getVerb(root, 1, random(FORM_I_PATTERNS))
  return getVerb(root, form)
}

export function exerciseDiacritics(word: string | Word): string {
  return applyDiacriticsPreference(word, 'some')
}

export const WINDOW_SIZES: Record<DimensionKey, number> = {
  tenses: 20,
  pronouns: 20,
  forms: 20,
  rootTypes: 20,
  nominals: 20,
}
const PROMOTION_THRESHOLDS: Record<DimensionKey, readonly number[]> = {
  tenses: [0.8, 0.8, 0.8, 0.8, 0.8],
  pronouns: [0.8, 0.8, 0.8],
  forms: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  rootTypes: [0.8, 0.8, 0.8, 0.8, 0.8],
  nominals: [0.8, 0.8],
}
export function parseDimensionStore(raw: unknown): DimensionStore {
  return normalizeDimensionStore(v.parse(DimensionStore, raw) as DimensionStore)
}

export function normalizeDimensionStore(store: DimensionStore): DimensionStore {
  return {
    profile: enforcePrerequisites(store.profile),
    windows: store.windows,
  }
}

function enforcePrerequisites(profile: DimensionProfile): DimensionProfile {
  const p = { ...profile }
  // Participles are taught after the common derived forms, and "which form is this participle?" has a
  // constant answer while only Form I is unlocked:
  if (p.nominals >= 1 && (p.tenses < 2 || p.forms < 4)) p.nominals = 0
  if (p.nominals >= 2 && p.forms < MAX_LEVELS.forms) p.nominals = 1
  return p
}

export function recordDimensionAnswer(
  store: DimensionStore,
  dimensions: readonly DimensionKey[],
  correct: boolean,
): DimensionStore {
  const windows = { ...store.windows }
  const trackedDimensions = new Set<DimensionKey>(dimensions)
  // Mirrors the participle gate in enforcePrerequisites, so the window does not fill against a level
  // that will be clamped straight back:
  if (store.profile.nominals === 0 && store.profile.tenses >= 2 && store.profile.forms >= 4)
    trackedDimensions.add('nominals')

  for (const dim of trackedDimensions) {
    const appended = [...windows[dim], correct]
    windows[dim] = appended.length > WINDOW_SIZES[dim] ? appended.slice(-WINDOW_SIZES[dim]) : appended
  }
  return { ...store, windows }
}

export function promoteDimensions(store: DimensionStore, allowPromotion = true): DimensionStore {
  const { profile, windows } = store
  const nextProfile = { ...profile }

  for (const dimension of DIMENSIONS) {
    const level = profile[dimension]
    const w = windows[dimension]
    if (
      allowPromotion &&
      w.length >= WINDOW_SIZES[dimension] &&
      w.filter(Boolean).length / w.length >= PROMOTION_THRESHOLDS[dimension][level] &&
      canPromote(profile, dimension)
    )
      setProfileDimension(nextProfile, dimension, level + 1)
  }

  const nextWindows = { ...windows }
  const enforced = enforcePrerequisites(nextProfile)
  for (const dimension of DIMENSIONS) {
    if (enforced[dimension] !== profile[dimension]) nextWindows[dimension] = []
  }

  return { profile: enforced, windows: nextWindows }
}

function setProfileDimension<K extends DimensionKey>(profile: DimensionProfile, dimension: K, value: number): void {
  profile[dimension] = clamp(value, 0, MAX_LEVELS[dimension]) as DimensionProfile[K]
}

function canPromote<T extends DimensionKey>(profile: DimensionProfile, dimension: T): boolean {
  const level = profile[dimension]

  // Do not unlock tenses, forms and root types before exposure to all singular pronouns:
  if (['tenses', 'forms', 'rootTypes'].includes(dimension) && profile.pronouns < 1) return false

  // Textbooks pair Form I past and present before any derived form, so gate the first derived form
  // on the present tense rather than the reverse:
  if (dimension === 'forms' && level === 0 && profile.tenses < 1) return false

  // Courses introduce the passive once the common derived forms are in hand, so gate it on Forms II-V:
  if (dimension === 'tenses' && level >= 3 && profile.forms < 4) return false

  return true
}

export function getDimensionChanges(previous: DimensionProfile, next: DimensionProfile): DimensionChange[] {
  const changes: DimensionChange[] = []
  for (const dimension of DIMENSIONS) {
    const current = previous[dimension]
    const target = next[dimension]
    if (target > current) {
      const items: DimensionUnlock[] = []
      for (let level = current + 1; level <= target; level++) {
        items.push(DIMENSION_UNLOCKS[dimension][level - 1])
      }
      if (items.length) changes.push({ dimension, items })
    }
  }
  return changes
}
