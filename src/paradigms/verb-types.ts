import type { FormIPattern } from './form-i-vowels'
import type { RootAnalysis } from './roots'
import type { Token } from './tokens'

export const FORMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const
export const QUADRILITERAL_FORMS = [1, 2, 3, 4] as const

export type TriliteralForm = (typeof FORMS)[number]
export type QuadriliteralForm = (typeof QUADRILITERAL_FORMS)[number]

declare const rootLength: unique symbol

export type RootText<Length extends 3 | 4> = string & { readonly [rootLength]: Length }

export interface Root<Tokens extends RootTokens = RootTokens> extends RootAnalysis {
  readonly text: RootText<Tokens['length']>
  readonly tokens: Tokens
}

export type RootLength<Value extends string, Acc extends readonly unknown[] = []> =
  Value extends RootText<infer Length>
    ? Length
    : string extends Value
      ? number
      : Value extends `${infer _}${infer Rest}`
        ? RootLength<Rest, [...Acc, unknown]>
        : Acc['length']

export type AllowedFormForRoot<Value extends string> = RootLength<Value> extends 4 ? QuadriliteralForm : TriliteralForm

export type TriliteralRootTokens = readonly [Token, Token, Token]
export type QuadriliteralRootTokens = readonly [Token, Token, Token, Token]
export type RootTokens = TriliteralRootTokens | QuadriliteralRootTokens

export const MASDAR_PATTERNS = [
  'fa3l',
  'fi3l',
  'fu3l',
  'fa3al',
  'fa3il',
  'fa3aal',
  'fa3iil',
  'fi3aal',
  'fu3aal',
  'fu3ool',
  'fu3oola',
  'fa3alaan',
  'fu3laan',
  'fa3aala',
  'fa3la',
  'fi3aala',
  'fi3la',
  'fu3la',
  'fi3al',
  'mimi',
] as const

export type MasdarPattern = (typeof MASDAR_PATTERNS)[number]
export type Passive = 'none' | 'impersonal'
export type Valency = 1 | 2 | 3
export type Preposition =
  | 'bi'
  | 'li'
  | 'ka'
  | 'fiy'
  | 'Eano'
  | 'mino'
  | '<ilaY'
  | 'EalaY'
  | 'Hat~aY'
  | 'muno*u'
  | 'mu*o'
  | 'rub~a'

interface VerbProps<Tokens extends RootTokens, Form extends number> {
  root: Root<Tokens>
  form: Form
  passive?: Passive
  hamzaElision?: boolean
  masdars?: readonly MasdarPattern[]
  lexicalMasdars?: readonly string[]
  lexicalPassiveParticiple?: string
  valency?: readonly Valency[]
  prepositions?: readonly Preposition[]
}

export type TriliteralFormIVerb = VerbProps<TriliteralRootTokens, 1> & {
  vowels: FormIPattern
  retainsInitialWaw?: boolean
  contractedImperative?: boolean
  lexicalActiveParticiple?: string
}

type TriliteralNonFormIVerb = VerbProps<TriliteralRootTokens, Exclude<TriliteralForm, 1>>
type TriliteralVerb = TriliteralFormIVerb | TriliteralNonFormIVerb

export type QuadriliteralVerb = VerbProps<QuadriliteralRootTokens, QuadriliteralForm>

export type FormIVerb = TriliteralFormIVerb
export type NonFormIVerb = TriliteralNonFormIVerb
export type Verb = TriliteralVerb | QuadriliteralVerb

export function isQuadriliteralVerb(verb: Verb): verb is QuadriliteralVerb {
  return verb.root.tokens.length === 4
}

export function isTriliteralFormIVerb(verb: Verb): verb is TriliteralFormIVerb {
  return verb.form === 1 && verb.root.tokens.length === 3
}

export type VerbBase<T extends Verb> = T & {
  id: string
  lemma: string
  rootId: string
  synthetic?: true
}

export type DisplayVerb<T extends Verb | TriliteralForm = Verb> = T extends Verb
  ? VerbBase<T>
  : VerbBase<Extract<Verb, { form: T }>>

export type TriliteralDisplayVerb<Form extends TriliteralForm = TriliteralForm> = VerbBase<
  Extract<TriliteralVerb, { form: Form }>
>

export type VerbForRootAndForm<Root extends string, Form extends AllowedFormForRoot<Root>> =
  RootLength<Root> extends 4
    ? QuadriliteralVerb
    : RootLength<Root> extends 3
      ? Form extends 1
        ? TriliteralFormIVerb
        : TriliteralNonFormIVerb
      : Form extends 1
        ? Extract<Verb, { form: 1 }>
        : Exclude<Verb, { form: 1 }>

export type DisplayVerbForRootAndForm<Root extends string, Form extends AllowedFormForRoot<Root>> = VerbBase<
  VerbForRootAndForm<Root, Form>
>
