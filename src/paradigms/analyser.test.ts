import { describe, expect, test } from 'vitest'
import { analyse } from './analyser'
import { getVerbById } from './verbs'

const elm1 = getVerbById('Elm-1')

describe('analyse', () => {
  test('lists every reading of a bare form', () => {
    const readings = analyse('تعلم')

    expect(readings).toHaveLength(40)
    expect(readings).toContainEqual({
      verb: elm1,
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
      { verb: elm1, paradigm: 'active.present.indicative', pronoun: '2ms', form: 'تَعْلَمُ' },
      { verb: elm1, paradigm: 'active.present.indicative', pronoun: '3fs', form: 'تَعْلَمُ' },
    ])
  })

  test('nominal readings carry no pronoun', () => {
    expect(analyse('عِلْم')).toContainEqual({ verb: elm1, paradigm: 'masdar', form: 'عِلْم' })
    expect(analyse('عالم')).toContainEqual({ verb: elm1, paradigm: 'active.participle', form: 'عَالِم' })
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
})
