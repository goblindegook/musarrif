import { describe, expect, test } from 'vitest'
import { FATHA } from '../paradigms/tokens'
import { measureMorpheme, Word } from '../paradigms/word'

describe('toMatchObjectT', () => {
  test('passes for matching objects', () => {
    expect({ value: 'كَتَبَ' }).toMatchObjectT({ value: 'كَتَبَ' })
  })

  test('includes transliterated diff for mismatches', () => {
    const run = () => expect({ value: 'كَتَبَ' }).toMatchObjectT({ value: 'كُتِبَ' })

    expect(run).toThrow(/Transliterated diff/)
    expect(run).toThrow(/kataba/)
    expect(run).toThrow(/kutiba/)
  })
})

describe('toMatchT', () => {
  test('passes for matching values', () => {
    expect('كَتَبَ').toMatchT('كَتَبَ')
  })

  test('includes transliterated diff for string mismatches', () => {
    const run = () => expect('كَتَبَ').toMatchT('كُتِبَ')

    expect(run).toThrow(/Transliterated diff/)
    expect(run).toThrow(/kataba/)
    expect(run).toThrow(/kutiba/)
  })

  test('includes transliterated diff for array mismatches', () => {
    const run = () => expect(['كَتَبَ']).toMatchT(['كُتِبَ'])

    expect(run).toThrow(/Transliterated diff/)
    expect(run).toThrow(/kataba/)
    expect(run).toThrow(/kutiba/)
  })

  test('transliterates the options inside a nested expect.toBeOneOf', () => {
    const run = () => expect({ value: 'كُتِبَ' }).toMatchT({ value: expect.toBeOneOf(['كَتَبَ', 'كَتَبَتْ']) })

    expect(run).toThrow(/Transliterated diff/)
    expect(run).toThrow(/kataba/)
    expect(run).toThrow(/kutiba/)
  })
})

describe('variant order', () => {
  test('toMatchT ignores the order of the forms in a cell', () => {
    expect({ '3ms': ['يَمُدَّ', 'يَمُدِّ', 'يَمْدُدْ'] }).toMatchT({ '3ms': ['يَمْدُدْ', 'يَمُدَّ', 'يَمُدِّ'] })
  })

  test('toMatchObjectT ignores the order of the forms in a cell', () => {
    expect({ '2ms': ['مُدَّ', 'مُدِّ', 'اُمْدُدْ'], '3ms': [] }).toMatchObjectT({ '2ms': ['اُمْدُدْ', 'مُدِّ', 'مُدَّ'] })
  })
})

describe('subset of the source forms', () => {
  test('toMatchT passes a cell whose forms the source all lists', () => {
    expect({ '2ms': ['مُرْ'] }).toMatchT({ '2ms': ['مُرْ', 'اُؤْمُرْ'] })
  })

  test('toMatchObjectT passes a cell whose forms the source all lists', () => {
    expect({ '2ms': ['مُرْ'], '3ms': [] }).toMatchObjectT({ '2ms': ['مُرْ', 'اُؤْمُرْ'] })
  })

  test('an empty cell fails against a source form', () => {
    expect(() => expect({ '3ms': [] }).toMatchT({ '3ms': ['يَمُدَّ'] })).toThrow()
  })
})

describe('ignoreSukuns', () => {
  test('toMatchT matches a form written without sukūn', () => {
    expect({ '1s': ['وَذِرْتُ'] }).toMatchT({ '1s': ['وَذِرتُ'] }, { ignoreSukuns: true })
  })

  test('toMatchObjectT matches a form written without sukūn', () => {
    expect({ '1s': ['وَذِرْتُ'], '3ms': ['وَذِرَ'] }).toMatchObjectT({ '1s': ['وَذِرتُ'] }, { ignoreSukuns: true })
  })
})

describe('stringification', () => {
  test('toMatchT stringifies both sides of a comparison', () => {
    const word = new Word([measureMorpheme(FATHA)])
    expect('َ').toMatchT(word)
    expect([word]).toMatchT([{ toString: () => 'َ' }])
  })

  test('toMatchT stringifies a Word', () => {
    expect(new Word([measureMorpheme(FATHA)])).toMatchT('َ')
  })

  test('toMatchObjectT stringifies nested values', () => {
    const received = {
      value: new Word([measureMorpheme(FATHA)]),
      values: [new Word([measureMorpheme(FATHA)])],
    }

    expect(received).toMatchObjectT({
      value: 'َ',
      values: ['َ'],
    })
  })
})
