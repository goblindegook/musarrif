import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('vrvr-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('vrvr-1')!)).toMatchT({
      '1s': ['ثَرْثَرْتُ'],
      '2ms': ['ثَرْثَرْتَ'],
      '2fs': ['ثَرْثَرْتِ'],
      '3ms': ['ثَرْثَرَ'],
      '3fs': ['ثَرْثَرَتْ'],
      '2d': ['ثَرْثَرْتُمَا'],
      '3md': ['ثَرْثَرَا'],
      '3fd': ['ثَرْثَرَتَا'],
      '1p': ['ثَرْثَرْنَا'],
      '2mp': ['ثَرْثَرْتُمْ'],
      '2fp': ['ثَرْثَرْتُنَّ'],
      '3mp': ['ثَرْثَرُوا'],
      '3fp': ['ثَرْثَرْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('vrvr-1')!, 'indicative')).toMatchT({
      '1s': ['أُثَرْثِرُ'],
      '2ms': ['تُثَرْثِرُ'],
      '2fs': ['تُثَرْثِرِينَ'],
      '3ms': ['يُثَرْثِرُ'],
      '3fs': ['تُثَرْثِرُ'],
      '2d': ['تُثَرْثِرَانِ'],
      '3md': ['يُثَرْثِرَانِ'],
      '3fd': ['تُثَرْثِرَانِ'],
      '1p': ['نُثَرْثِرُ'],
      '2mp': ['تُثَرْثِرُونَ'],
      '2fp': ['تُثَرْثِرْنَ'],
      '3mp': ['يُثَرْثِرُونَ'],
      '3fp': ['يُثَرْثِرْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('vrvr-1')!, 'subjunctive')).toMatchT({
      '1s': ['أُثَرْثِرَ'],
      '2ms': ['تُثَرْثِرَ'],
      '2fs': ['تُثَرْثِرِي'],
      '3ms': ['يُثَرْثِرَ'],
      '3fs': ['تُثَرْثِرَ'],
      '2d': ['تُثَرْثِرَا'],
      '3md': ['يُثَرْثِرَا'],
      '3fd': ['تُثَرْثِرَا'],
      '1p': ['نُثَرْثِرَ'],
      '2mp': ['تُثَرْثِرُوا'],
      '2fp': ['تُثَرْثِرْنَ'],
      '3mp': ['يُثَرْثِرُوا'],
      '3fp': ['يُثَرْثِرْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('vrvr-1')!, 'jussive')).toMatchT({
      '1s': ['أُثَرْثِرْ'],
      '2ms': ['تُثَرْثِرْ'],
      '2fs': ['تُثَرْثِرِي'],
      '3ms': ['يُثَرْثِرْ'],
      '3fs': ['تُثَرْثِرْ'],
      '2d': ['تُثَرْثِرَا'],
      '3md': ['يُثَرْثِرَا'],
      '3fd': ['تُثَرْثِرَا'],
      '1p': ['نُثَرْثِرْ'],
      '2mp': ['تُثَرْثِرُوا'],
      '2fp': ['تُثَرْثِرْنَ'],
      '3mp': ['يُثَرْثِرُوا'],
      '3fp': ['يُثَرْثِرْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('vrvr-1')!)).toMatchObjectT({
      '2ms': ['ثَرْثِرْ'],
      '2fs': ['ثَرْثِرِي'],
      '2d': ['ثَرْثِرَا'],
      '2mp': ['ثَرْثِرُوا'],
      '2fp': ['ثَرْثِرْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('vrvr-1')!)).toMatchObjectT({
      '3ms': ['ثُرْثِرَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('vrvr-1')!, 'indicative')).toMatchObjectT({
      '3ms': ['يُثَرْثَرُ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('vrvr-1')!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُثَرْثَرَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('vrvr-1')!, 'jussive')).toMatchObjectT({
      '3ms': ['يُثَرْثَرْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('vrvr-1')!)).toMatchT('مُثَرْثِر')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('vrvr-1')!)).toMatchT('مُثَرْثَر')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('vrvr-1')!))).toMatchT(new Set(['ثَرْثَرَة']))
  })
})
