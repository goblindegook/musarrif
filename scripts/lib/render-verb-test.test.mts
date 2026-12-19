import { describe, expect, test } from 'vitest'
import { renderVerbTestFile } from './render-verb-test.mts'

const PARSED_FIXTURE = {
  paradigms: {
    'active past': {
      '1s': ['كَتَبْتُ'],
      '1p': ['كَتَبْنَا'],
      '2ms': ['كَتَبْتَ'],
      '2fs': ['كَتَبْتِ'],
      '2d': ['كَتَبْتُمَا'],
      '2mp': ['كَتَبْتُمْ'],
      '2fp': ['كَتَبْتُنَّ'],
      '3ms': ['كَتَبَ'],
      '3fs': ['كَتَبَتْ'],
      '3md': ['كَتَبَا'],
      '3fd': ['كَتَبَتَا'],
      '3mp': ['كَتَبُوا'],
      '3fp': ['كَتَبْنَ'],
    },
    'active imperative': {
      '2ms': ['اُكْتُبْ'],
      '2fs': ['اُكْتُبِي'],
      '2d': ['اُكْتُبَا'],
      '2mp': ['اُكْتُبُوا'],
      '2fp': ['اُكْتُبْنَ'],
    },
    'passive past': {
      '1s': ['كُتِبْتُ'],
      '1p': ['كُتِبْنَا'],
      '2ms': ['كُتِبْتَ'],
      '2fs': ['كُتِبْتِ'],
      '2d': ['كُتِبْتُمَا'],
      '2mp': ['كُتِبْتُمْ'],
      '2fp': ['كُتِبْتُنَّ'],
      '3ms': ['كُتِبَ'],
      '3fs': ['كُتِبَتْ'],
      '3md': ['كُتِبَا'],
      '3fd': ['كُتِبَتَا'],
      '3mp': ['كُتِبُوا'],
      '3fp': ['كُتِبْنَ'],
    },
  },
  nominals: {
    activeParticiple: 'كَاتِب',
    masdar: ['كِتَابَة', 'كَتْب', 'كِتَاب'],
    passiveParticiple: 'مَكْتُوب',
  },
} satisfies Parameters<typeof renderVerbTestFile>[1]

describe('renderVerbTestFile', () => {
  test('renders test blocks using the project matcher conventions', () => {
    const file = renderVerbTestFile('ktb-1', PARSED_FIXTURE, 'wiktionary')

    expect(file).not.toContain("const verb = getVerbById('ktb-1')!")
    expect(file).toContain("describe('ktb-1 (Wiktionary)', () => {")
    expect(file).toContain("test('active past', () => {")
    expect(file).toContain("expect(conjugatePast(getVerbById('ktb-1')!)).toMatchT({")
    expect(file).toContain("test('active imperative', () => {")
    expect(file).toContain("expect(conjugateImperative(getVerbById('ktb-1')!)).toMatchObjectT({")
    expect(file).toContain("test('active participle', () => {")
    expect(file).toContain("test('passive participle', () => {")
    expect(file).toContain("test('masdar', () => {")
    expect(file).toContain(
      "expect(new Set(deriveMasdar(getVerbById('ktb-1')!))).toMatchT(new Set(['كِتَابَة', 'كَتْب', 'كِتَاب']))",
    )
  })

  test('renders valid string literals for slugs containing apostrophes', () => {
    const file = renderVerbTestFile("qr'-1", PARSED_FIXTURE, 'reverso')

    expect(file).toContain('describe("qr\'-1 (Reverso)", () => {')
    expect(file).toContain('getVerbById("qr\'-1")!')
  })

  test('renders valid getVerbById calls for slugs containing dollar-apostrophe replacement patterns', () => {
    const file = renderVerbTestFile(
      "n$'-4",
      {
        ...PARSED_FIXTURE,
        paradigms: {
          ...PARSED_FIXTURE.paradigms,
          'active present indicative': PARSED_FIXTURE.paradigms['active past'],
        },
      },
      'wiktionary',
    )

    expect(file).toContain("expect(conjugatePresentMood(getVerbById(\"n$'-4\")!, 'indicative')).toMatchT({")
  })

  test('labels the describe block with the ElixirFM source', () => {
    const file = renderVerbTestFile('ktb-1', PARSED_FIXTURE, 'elixirfm')

    expect(file).toContain("describe('ktb-1 (ElixirFM)', () => {")
  })

  test('forwards the parsed matcher options to every assertion', () => {
    const file = renderVerbTestFile(
      'ktb-1',
      { ...PARSED_FIXTURE, matcherOptions: { ignoreSukuns: true } },
      'wiktionary',
    )

    expect(file).toContain("      '3fp': ['كَتَبْنَ'],\n    }, { ignoreSukuns: true })")
    expect(file).toContain(
      "expect(deriveActiveParticiple(getVerbById('ktb-1')!)).toMatchT('كَاتِب', { ignoreSukuns: true })",
    )
    expect(file).toContain(
      "expect(new Set(deriveMasdar(getVerbById('ktb-1')!))).toMatchT(new Set(['كِتَابَة', 'كَتْب', 'كِتَاب']), { ignoreSukuns: true })",
    )
  })

  test('renders every paradigm slot as its list of forms', () => {
    const file = renderVerbTestFile(
      'mdd-1',
      {
        ...PARSED_FIXTURE,
        paradigms: {
          ...PARSED_FIXTURE.paradigms,
          'active present jussive': {
            '1s': ['أَمُدَّ', 'أَمُدِّ', 'أَمْدُدْ'],
            '2ms': ['تَمُدَّ', 'تَمُدِّ', 'تَمْدُدْ'],
            '2fs': ['تَمُدِّي'],
            '3ms': ['يَمُدَّ', 'يَمُدِّ', 'يَمْدُدْ'],
            '3fs': ['تَمُدَّ', 'تَمُدِّ', 'تَمْدُدْ'],
            '2d': ['تَمُدَّا'],
            '3md': ['يَمُدَّا'],
            '3fd': ['تَمُدَّا'],
            '1p': ['نَمُدَّ', 'نَمُدِّ', 'نَمْدُدْ'],
            '2mp': ['تَمُدُّوا'],
            '2fp': ['تَمْدُدْنَ'],
            '3mp': ['يَمُدُّوا'],
            '3fp': ['يَمْدُدْنَ'],
          },
        },
      },
      'wiktionary',
    )

    expect(file).toContain("expect(conjugatePresentMood(getVerbById('mdd-1')!, 'jussive')).toMatchT({")
    expect(file).toContain("'3ms': ['يَمُدَّ', 'يَمُدِّ', 'يَمْدُدْ'],")
    expect(file).toContain("'2fs': ['تَمُدِّي'],")
  })
})
