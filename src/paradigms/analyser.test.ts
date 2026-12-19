import { describe, expect, test } from 'vitest'
import { analyse } from './analyser'
import { getVerbById } from './verbs'

describe('analyse', () => {
  test('lists every reading of a bare form', () => {
    const readings = analyse('تعلم')

    expect(readings).toHaveLength(40)
    expect(readings).toContainEqual({
      verb: getVerbById('Elm-1'),
      paradigm: 'active.present.indicative',
      pronoun: '3fs',
      form: 'تَعْلَمُ',
    })
    expect(readings).toContainEqual({
      verb: getVerbById('Elm-5'),
      paradigm: 'active.imperative',
      pronoun: '2ms',
      form: 'تَعَلَّمْ',
    })
    expect(readings).toContainEqual({
      verb: getVerbById('Elm-5'),
      paradigm: 'passive.past',
      pronoun: '3ms',
      form: 'تُعُلِّمَ',
    })
  })

  test('typed marks narrow the readings', () => {
    expect(analyse('تَعلَمُ')).toEqual([
      { verb: getVerbById('Elm-1'), paradigm: 'active.present.indicative', pronoun: '2ms', form: 'تَعْلَمُ' },
      { verb: getVerbById('Elm-1'), paradigm: 'active.present.indicative', pronoun: '3fs', form: 'تَعْلَمُ' },
    ])
  })

  test('finds a written-out doubled jussive under its canonical form', () => {
    expect(analyse('يَمْدُدْ')).toEqual([
      { verb: getVerbById('mdd-1'), paradigm: 'active.present.jussive', pronoun: '3ms', form: 'يَمُدَّ' },
    ])
  })

  test('finds a doubled jussive with kasra under its canonical form', () => {
    expect(analyse('يَمُدِّ')).toEqual([
      { verb: getVerbById('mdd-1'), paradigm: 'active.present.jussive', pronoun: '3ms', form: 'يَمُدَّ' },
    ])
  })

  test('a bare doubled jussive is read once', () => {
    expect(
      analyse('يمد').filter(({ verb, paradigm }) => verb.id === 'mdd-1' && paradigm === 'active.present.jussive'),
    ).toEqual([{ verb: getVerbById('mdd-1'), paradigm: 'active.present.jussive', pronoun: '3ms', form: 'يَمُدَّ' }])
  })

  test('nominal readings carry no pronoun', () => {
    expect(analyse('عِلْم')).toContainEqual({ verb: getVerbById('Elm-1'), paradigm: 'masdar', form: 'عِلْم' })
    expect(analyse('عالم')).toContainEqual({ verb: getVerbById('Elm-1'), paradigm: 'active.participle', form: 'عَالِم' })
  })

  test('finds a one-letter imperative', () => {
    expect(analyse('ق')).toContainEqual({
      verb: getVerbById('wqy-1'),
      paradigm: 'active.imperative',
      pronoun: '2ms',
      form: 'قِ',
    })
  })

  test('orders verbs by frequency', () => {
    // تَعَلَّمَ is more frequent than عَلَّمَ although the dataset lists Form II first.
    expect(analyse('تعلم')[12]).toMatchObject({ verb: getVerbById('Elm-5') })
  })

  test('reads a form of a verb with restricted paradigms', () => {
    expect(analyse('ليس')).toContainEqual({
      verb: getVerbById('lys-1'),
      paradigm: 'active.past',
      pronoun: '3ms',
      form: 'لَيْسَ',
    })
  })

  test.each([
    ['ا\u0654كل', { verb: getVerbById("'kl-1"), paradigm: 'active.past', pronoun: '3ms', form: 'أَكَلَ' }],
    ['ا\u0653من', { verb: getVerbById("'mn-2"), paradigm: 'active.past', pronoun: '3ms', form: 'أَمَّنَ' }],
    ['مسو\u0654ول', { verb: getVerbById("s'l-1"), paradigm: 'passive.participle', form: 'مَسْؤُول' }],
  ])('reads %s with a decomposed hamza or madda', (query, reading) => {
    expect(analyse(query)).toContainEqual(reading)
  })

  test.each(['تعلم،', '«تعلم»', 'تعلم؟', 'تعلم\u200f'])('reads %s without its punctuation', (query) => {
    expect(analyse(query)).toContainEqual({
      verb: getVerbById('Elm-1'),
      paradigm: 'active.present.indicative',
      pronoun: '3fs',
      form: 'تَعْلَمُ',
    })
  })
})
