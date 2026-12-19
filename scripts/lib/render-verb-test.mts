import { PRONOUN_IDS } from '../../src/paradigms/pronouns.ts'
import type { GenerationTool, MatcherOptions, ParsedParadigms, PronounId, VerbParadigm } from './paradigms.mts'

const SOURCE_LABEL: Record<GenerationTool, string> = {
  wiktionary: 'Wiktionary',
  reverso: 'Reverso',
  elixirfm: 'ElixirFM',
  qutrub: 'Qutrub',
}

const PARADIGM_ORDER: VerbParadigm[] = [
  'active past',
  'active present indicative',
  'active present subjunctive',
  'active present jussive',
  'active imperative',
  'passive past',
  'passive present indicative',
  'passive present subjunctive',
  'passive present jussive',
]

function toStringLiteral(value: string): string {
  return value.includes("'") ? JSON.stringify(value) : `'${value}'`
}

function formatObject(values: Partial<Record<PronounId, string[]>>): string {
  const lines = PRONOUN_IDS.filter((pronoun) => values[pronoun]?.length).map((pronoun) => {
    const options = values[pronoun] as string[]
    return `      '${pronoun}': [${options.map(toStringLiteral).join(', ')}],`
  })
  return ['{', ...lines, '    }'].join('\n')
}

function formatMatcherOptions(options: MatcherOptions = {}): string {
  const entries = Object.entries(options).map(([key, value]) => `${key}: ${value}`)
  return entries.length > 0 ? `, { ${entries.join(', ')} }` : ''
}

function renderParadigmBody(
  slug: string,
  paradigm: VerbParadigm,
  values: Partial<Record<PronounId, string[]>>,
  options: string,
): string {
  const count = Object.keys(values).length
  const matcher = count === PRONOUN_IDS.length ? 'toMatchT' : 'toMatchObjectT'

  const CONJUGATOR: Record<VerbParadigm, string> = {
    'active past': 'conjugatePast(verb)',
    'active present indicative': "conjugatePresentMood(verb, 'indicative')",
    'active present subjunctive': "conjugatePresentMood(verb, 'subjunctive')",
    'active present jussive': "conjugatePresentMood(verb, 'jussive')",
    'active imperative': 'conjugateImperative(verb)',
    'passive past': 'conjugatePassivePast(verb)',
    'passive present indicative': "conjugatePassivePresentMood(verb, 'indicative')",
    'passive present subjunctive': "conjugatePassivePresentMood(verb, 'subjunctive')",
    'passive present jussive': "conjugatePassivePresentMood(verb, 'jussive')",
  }

  const conjugationCall = CONJUGATOR[paradigm].replace('verb', () => `getVerbById(${toStringLiteral(slug)})!`)
  return `  test('${paradigm}', () => {\n    expect(${conjugationCall}).${matcher}(${formatObject(values)}${options})\n  })`
}

export function renderVerbTestFile(slug: string, parsed: ParsedParadigms, source: GenerationTool): string {
  const needsActivePresent =
    parsed.paradigms['active present indicative'] ||
    parsed.paradigms['active present subjunctive'] ||
    parsed.paradigms['active present jussive']
  const needsPassivePresent =
    parsed.paradigms['passive present indicative'] ||
    parsed.paradigms['passive present subjunctive'] ||
    parsed.paradigms['passive present jussive']

  const imports = [
    "import { describe, expect, test } from 'vitest'",
    "import { conjugateImperative } from '../active/imperative'",
    "import { conjugatePast } from '../active/past'",
    needsActivePresent ? "import { conjugatePresentMood } from '../active/present'" : '',
    "import { deriveMasdar } from '../nominal/masdar'",
    "import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'",
    "import { conjugatePassivePast } from '../passive/past'",
    needsPassivePresent ? "import { conjugatePassivePresentMood } from '../passive/present'" : '',
    "import { getVerbById } from '../verbs'",
  ]
    .filter(Boolean)
    .join('\n')

  const options = formatMatcherOptions(parsed.matcherOptions)
  const tests: string[] = []

  for (const paradigm of PARADIGM_ORDER) {
    const values = parsed.paradigms[paradigm]
    if (!values || Object.keys(values).length === 0) continue
    tests.push(renderParadigmBody(slug, paradigm, values, options))
  }

  if (parsed.nominals.activeParticiple) {
    tests.push(
      `  test('active participle', () => {\n    expect(deriveActiveParticiple(getVerbById(${toStringLiteral(slug)})!)).toMatchT('${parsed.nominals.activeParticiple}'${options})\n  })`,
    )
  }

  if (parsed.nominals.passiveParticiple) {
    tests.push(
      `  test('passive participle', () => {\n    expect(derivePassiveParticiple(getVerbById(${toStringLiteral(slug)})!)).toMatchT('${parsed.nominals.passiveParticiple}'${options})\n  })`,
    )
  }

  if (parsed.nominals.masdar?.length) {
    const masdarList = parsed.nominals.masdar.map((value) => `'${value}'`).join(', ')
    tests.push(
      `  test('masdar', () => {\n    expect(new Set(deriveMasdar(getVerbById(${toStringLiteral(slug)})!))).toMatchT(new Set([${masdarList}])${options})\n  })`,
    )
  }

  return `${imports}

describe(${toStringLiteral(`${slug} (${SOURCE_LABEL[source]})`)}, () => {
${tests.join('\n\n')}
})
`
}
