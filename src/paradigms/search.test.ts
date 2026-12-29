import { describe, expect, test } from 'vitest'
import en from '../locales/en.verbs.json'
import pt from '../locales/pt.verbs.json'
import { search } from './search'
import { getVerbById, verbs } from './verbs'

describe('search', () => {
  test('matches a verb when only an inflected form is provided', () => {
    const matches = search('يكتبون')

    expect(matches.find((verb) => verb.root.text === 'كتب')).toBeDefined()
  })

  test('combines matches from multiple root candidates in the same input', () => {
    const matches = search('يكتبون قرأ')

    expect(matches.find((verb) => verb.root.text === 'كتب')).toBeDefined()
    expect(matches.find((verb) => verb.root.text === 'قرء')).toBeDefined()
  })

  test('returns all derived forms for a matched root', () => {
    const forms = search('ءمن').filter((verb) => verb.root.text === 'ءمن')

    expect(forms.length).toBeGreaterThan(1)
  })

  test('returns all derived forms for a matched root with regular hamza', () => {
    const forms = search('ءمن').filter((verb) => verb.root.text === 'ءمن')

    expect(forms.length).toBeGreaterThan(1)
  })

  test('suggests matches when only part of the root is typed', () => {
    const matches = search('كت')

    expect(matches.find((verb) => verb.root.text === 'كتب')).toBeDefined()
  })

  test('falls back to lemma-prefix matching for suggestions', () => {
    const matches = search('آم')

    expect(matches.map((verb) => verb.lemma)).toContainEqual(expect.stringMatching(/^آم/))
  })

  test('keeps exact-root matches ahead of more distant roots', () => {
    expect(
      search('امن ب')
        .map((verb) => verb.root.text)
        .slice(0, 3),
    ).toEqual(['ءمن', 'ءمن', 'ءمن'])
  })

  test.each([
    ['ktb', 'كتب'],
    ['Elm', 'علم'],
    ['kt', 'كتب'],
    ['kataba', 'كتب'],
  ])('matches verbs by Buckwalter input "%s"', (query, expectedRoot) => {
    const matches = search(query, { gloss: () => '', language: 'test' })

    expect(matches.find((verb) => verb.root.text === expectedRoot)).toBeDefined()
  })

  test.each([
    ['KTB', 'كتب'],
    ['Kataba', 'كتب'],
    ['ELM', 'علم'],
    ['fth', 'فتح'],
    ['FTH', 'فتح'],
    ['ftH', 'فتح'],
  ])('matches root and lemma case-insensitively for "%s"', (query, expectedRoot) => {
    const matches = search(query, { gloss: () => '', language: 'casefold' })

    expect(matches.find((verb) => verb.root.text === expectedRoot)).toBeDefined()
  })

  test.each([
    ['kharaja', 'خرج'],
    ['dhahaba', 'ذهب'],
    ['shariba', 'شرب'],
    ['ghasala', 'غسل'],
  ])('matches verbs by romanised digraph input "%s"', (query, expectedRoot) => {
    const matches = search(query, { gloss: () => '', language: 'digraph' })

    expect(matches.find((verb) => verb.root.text === expectedRoot)).toBeDefined()
  })

  test('matches a root-triplet romanised digraph without vowels between consonants', () => {
    const matches = search('khrj', { gloss: () => '', language: 'digraph' })

    expect(matches.find((verb) => verb.root.text === 'خرج')).toBeDefined()
  })

  test('matches verbs by translated text', () => {
    const translations = (en as { verbs?: Record<string, string> }).verbs ?? {}
    const matches = search('translate', { gloss: (key) => translations[key], language: 'en' })

    expect(matches.find((verb) => verb.id === 'trjm-1')).toBeDefined()
  })

  test('ranks the more common verb first among translated matches', () => {
    const translations: Record<string, string> = en.verbs
    const matches = search('write', { gloss: (key) => translations[key], language: 'en' })

    expect(matches[0]?.id).toBe('ktb-1')
  })

  test.each([
    { language: 'en', locale: en, query: 'go', expected: '*hb-1' },
    { language: 'en', locale: en, query: 'to go', expected: '*hb-1' },
    { language: 'en', locale: en, query: 'eat', expected: "'kl-1" },
    { language: 'en', locale: en, query: 'read', expected: "qr'-1" },
    { language: 'en', locale: en, query: 'form', expected: '$kl-2' },
    { language: 'en', locale: en, query: 'spe', expected: 'Hdv-5' },
    { language: 'pt', locale: pt, query: 'ir', expected: '*hb-1' },
    { language: 'pt', locale: pt, query: 'comer', expected: "'kl-1" },
  ])('ranks "$expected" first for "$query" in $language', ({ language, locale, query, expected }) => {
    const translations: Record<string, string> = locale.verbs

    expect(search(query, { gloss: (key) => translations[key], language })[0]?.id).toBe(expected)
  })

  test('partitions translated matches by language', () => {
    const english: Record<string, string> = en?.verbs ?? {}
    const portuguese: Record<string, string> = pt?.verbs ?? {}

    const englishMatches = search('translate', { gloss: (key) => english[key], language: 'en' })
    const portugueseMatches = search('translate', { gloss: (key) => portuguese[key], language: 'pt' })

    expect(englishMatches.length).toBeGreaterThan(portugueseMatches.length)
  })

  test('uses a different cache entry once translated search is enabled', () => {
    const untranslated = search('write')
    const english = (en as { verbs?: Record<string, string> }).verbs ?? {}
    const translated = search('write', { gloss: (key) => english[key], language: 'en' })

    expect(untranslated).toEqual([])
    expect(translated[0]?.id).toBe('ktb-1')
  })

  test('does not filter on an empty query', () => {
    expect(search('', { gloss: () => '', language: 'short' })).toEqual(verbs)
  })

  test('filters on a one-letter query', () => {
    expect(search('ق', { gloss: () => '', language: 'short' })).toContain(getVerbById('wqy-1'))
    expect(search('ق', { gloss: () => '', language: 'short' }).length).toBeLessThan(verbs.length)
  })

  test.each([
    ['لُوقِيَ', 'lqy-3'],
    ['رُوعِيَ', 'rEy-3'],
    ['يُعِيرُ', 'Ewr-4'],
    ['مُلَاقٍ', 'lqy-3'],
    ['لِقَاء', 'lqy-3'],
  ])('ranks the verb of the form "%s" in the top ten', (query, expectedId) => {
    expect(
      search(query)
        .slice(0, 10)
        .map((verb) => verb.id),
    ).toContain(expectedId)
  })

  test('finds a verb from a word typed halfway', () => {
    expect(search('استخد')[0]?.id).toBe('xdm-10')
  })

  test.each([
    ['يعير', ['Ewr-4', 'Eyr-1', 'Eyr-2']],
    ['يَعِيرُ', ['Eyr-1']],
    ['يُعِيرُ', ['Ewr-4']],
  ])('narrows the verbs of "%s" by the diacritics typed', (query, expectedIds) => {
    expect(search(query).map((verb) => verb.id)).toEqual(expectedIds)
  })

  test('finds a doubled verb from its two-letter written form', () => {
    expect(search('مَدَّ')[0]?.id).toBe('mdd-1')
  })

  test('ranks an exact lemma first', () => {
    expect(search('عَلِمَ')[0]?.id).toBe('Elm-1')
  })

  test('finds verbs with restricted paradigms from their forms', () => {
    expect(search('لَسْتُ').map((verb) => verb.root.text)).toContain('ليس')
  })
})
