import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('Dmm-7 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('Dmm-7')!)).toMatchT({
      '1s': ['اِنْضَمَمْتُ'],
      '2ms': ['اِنْضَمَمْتَ'],
      '2fs': ['اِنْضَمَمْتِ'],
      '3ms': ['اِنْضَمَّ'],
      '3fs': ['اِنْضَمَّتْ'],
      '2d': ['اِنْضَمَمْتُمَا'],
      '3md': ['اِنْضَمَّا'],
      '3fd': ['اِنْضَمَّتَا'],
      '1p': ['اِنْضَمَمْنَا'],
      '2mp': ['اِنْضَمَمْتُمْ'],
      '2fp': ['اِنْضَمَمْتُنَّ'],
      '3mp': ['اِنْضَمُّوا'],
      '3fp': ['اِنْضَمَمْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('Dmm-7')!, 'indicative')).toMatchT({
      '1s': ['أَنْضَمُّ'],
      '2ms': ['تَنْضَمُّ'],
      '2fs': ['تَنْضَمِّينَ'],
      '3ms': ['يَنْضَمُّ'],
      '3fs': ['تَنْضَمُّ'],
      '2d': ['تَنْضَمَّانِ'],
      '3md': ['يَنْضَمَّانِ'],
      '3fd': ['تَنْضَمَّانِ'],
      '1p': ['نَنْضَمُّ'],
      '2mp': ['تَنْضَمُّونَ'],
      '2fp': ['تَنْضَمِمْنَ'],
      '3mp': ['يَنْضَمُّونَ'],
      '3fp': ['يَنْضَمِمْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('Dmm-7')!, 'subjunctive')).toMatchT({
      '1s': ['أَنْضَمَّ'],
      '2ms': ['تَنْضَمَّ'],
      '2fs': ['تَنْضَمِّي'],
      '3ms': ['يَنْضَمَّ'],
      '3fs': ['تَنْضَمَّ'],
      '2d': ['تَنْضَمَّا'],
      '3md': ['يَنْضَمَّا'],
      '3fd': ['تَنْضَمَّا'],
      '1p': ['نَنْضَمَّ'],
      '2mp': ['تَنْضَمُّوا'],
      '2fp': ['تَنْضَمِمْنَ'],
      '3mp': ['يَنْضَمُّوا'],
      '3fp': ['يَنْضَمِمْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('Dmm-7')!, 'jussive')).toMatchT({
      '1s': ['أَنْضَمَّ', 'أَنْضَمِّ', 'أَنْضَمِمْ'],
      '2ms': ['تَنْضَمَّ', 'تَنْضَمِّ', 'تَنْضَمِمْ'],
      '2fs': ['تَنْضَمِّي'],
      '3ms': ['يَنْضَمَّ', 'يَنْضَمِّ', 'يَنْضَمِمْ'],
      '3fs': ['تَنْضَمَّ', 'تَنْضَمِّ', 'تَنْضَمِمْ'],
      '2d': ['تَنْضَمَّا'],
      '3md': ['يَنْضَمَّا'],
      '3fd': ['تَنْضَمَّا'],
      '1p': ['نَنْضَمَّ', 'نَنْضَمِّ', 'نَنْضَمِمْ'],
      '2mp': ['تَنْضَمُّوا'],
      '2fp': ['تَنْضَمِمْنَ'],
      '3mp': ['يَنْضَمُّوا'],
      '3fp': ['يَنْضَمِمْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('Dmm-7')!)).toMatchObjectT({
      '2ms': ['اِنْضَمَّ', 'اِنْضَمِّ', 'اِنْضَمِمْ'],
      '2fs': ['اِنْضَمِّي'],
      '2d': ['اِنْضَمَّا'],
      '2mp': ['اِنْضَمُّوا'],
      '2fp': ['اِنْضَمِمْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('Dmm-7')!)).toMatchObjectT({
      '3ms': ['اُنْضُمَّ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('Dmm-7')!, 'indicative')).toMatchObjectT({
      '3ms': ['يُنْضَمُّ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Dmm-7')!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُنْضَمَّ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Dmm-7')!, 'jussive')).toMatchObjectT({
      '3ms': ['يُنْضَمَّ', 'يُنْضَمِّ', 'يُنْضَمَمْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('Dmm-7')!)).toMatchT('مُنْضَمّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('Dmm-7')!)).toMatchT('مُنْضَمّ')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('Dmm-7')!))).toMatchT(new Set(['اِنْضِمَام']))
  })
})
