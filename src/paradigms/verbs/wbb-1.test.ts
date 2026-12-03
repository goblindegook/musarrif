import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('wbb-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('wbb-1')!)).toEqualT({
      '1s': 'وَبَبْتُ',
      '2ms': 'وَبَبْتَ',
      '2fs': 'وَبَبْتِ',
      '3ms': 'وَبَّ',
      '3fs': 'وَبَّتْ',
      '2d': 'وَبَبْتُمَا',
      '3md': 'وَبَّا',
      '3fd': 'وَبَّتَا',
      '1p': 'وَبَبْنَا',
      '2mp': 'وَبَبْتُمْ',
      '2fp': 'وَبَبْتُنَّ',
      '3mp': 'وَبُّوا',
      '3fp': 'وَبَبْنَ',
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('wbb-1')!, 'indicative')).toEqualT({
      '1s': 'أَوُبُّ',
      '2ms': 'تَوُبُّ',
      '2fs': 'تَوُبِّينَ',
      '3ms': 'يَوُبُّ',
      '3fs': 'تَوُبُّ',
      '2d': 'تَوُبَّانِ',
      '3md': 'يَوُبَّانِ',
      '3fd': 'تَوُبَّانِ',
      '1p': 'نَوُبُّ',
      '2mp': 'تَوُبُّونَ',
      '2fp': 'تَوْبُبْنَ',
      '3mp': 'يَوُبُّونَ',
      '3fp': 'يَوْبُبْنَ',
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('wbb-1')!, 'subjunctive')).toEqualT({
      '1s': 'أَوُبَّ',
      '2ms': 'تَوُبَّ',
      '2fs': 'تَوُبِّي',
      '3ms': 'يَوُبَّ',
      '3fs': 'تَوُبَّ',
      '2d': 'تَوُبَّا',
      '3md': 'يَوُبَّا',
      '3fd': 'تَوُبَّا',
      '1p': 'نَوُبَّ',
      '2mp': 'تَوُبُّوا',
      '2fp': 'تَوْبُبْنَ',
      '3mp': 'يَوُبُّوا',
      '3fp': 'يَوْبُبْنَ',
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('wbb-1')!, 'jussive')).toEqualT({
      '1s': expect.toBeOneOf(['أَوُبَّ', 'أَوُبِّ', 'أَوْبُبْ']),
      '2ms': expect.toBeOneOf(['تَوُبَّ', 'تَوُبِّ', 'تَوْبُبْ']),
      '2fs': 'تَوُبِّي',
      '3ms': expect.toBeOneOf(['يَوُبَّ', 'يَوُبِّ', 'يَوْبُبْ']),
      '3fs': expect.toBeOneOf(['تَوُبَّ', 'تَوُبِّ', 'تَوْبُبْ']),
      '2d': 'تَوُبَّا',
      '3md': 'يَوُبَّا',
      '3fd': 'تَوُبَّا',
      '1p': expect.toBeOneOf(['نَوُبَّ', 'نَوُبِّ', 'نَوْبُبْ']),
      '2mp': 'تَوُبُّوا',
      '2fp': 'تَوْبُبْنَ',
      '3mp': 'يَوُبُّوا',
      '3fp': 'يَوْبُبْنَ',
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('wbb-1')!)).toMatchObjectT({
      '2ms': expect.toBeOneOf(['وُبَّ', 'وُبِّ', 'اُوبُبْ']),
      '2fs': 'وُبِّي',
      '2d': 'وُبَّا',
      '2mp': 'وُبُّوا',
      '2fp': 'اُوبُبْنَ',
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('wbb-1')!)).toEqualT({
      '1s': 'وُبِبْتُ',
      '2ms': 'وُبِبْتَ',
      '2fs': 'وُبِبْتِ',
      '3ms': 'وُبَّ',
      '3fs': 'وُبَّتْ',
      '2d': 'وُبِبْتُمَا',
      '3md': 'وُبَّا',
      '3fd': 'وُبَّتَا',
      '1p': 'وُبِبْنَا',
      '2mp': 'وُبِبْتُمْ',
      '2fp': 'وُبِبْتُنَّ',
      '3mp': 'وُبُّوا',
      '3fp': 'وُبِبْنَ',
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('wbb-1')!, 'indicative')).toEqualT({
      '1s': 'أُوَبُّ',
      '2ms': 'تُوَبُّ',
      '2fs': 'تُوَبِّينَ',
      '3ms': 'يُوَبُّ',
      '3fs': 'تُوَبُّ',
      '2d': 'تُوَبَّانِ',
      '3md': 'يُوَبَّانِ',
      '3fd': 'تُوَبَّانِ',
      '1p': 'نُوَبُّ',
      '2mp': 'تُوَبُّونَ',
      '2fp': 'تُوبَبْنَ',
      '3mp': 'يُوَبُّونَ',
      '3fp': 'يُوبَبْنَ',
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('wbb-1')!, 'subjunctive')).toEqualT({
      '1s': 'أُوَبَّ',
      '2ms': 'تُوَبَّ',
      '2fs': 'تُوَبِّي',
      '3ms': 'يُوَبَّ',
      '3fs': 'تُوَبَّ',
      '2d': 'تُوَبَّا',
      '3md': 'يُوَبَّا',
      '3fd': 'تُوَبَّا',
      '1p': 'نُوَبَّ',
      '2mp': 'تُوَبُّوا',
      '2fp': 'تُوبَبْنَ',
      '3mp': 'يُوَبُّوا',
      '3fp': 'يُوبَبْنَ',
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('wbb-1')!, 'jussive')).toEqualT({
      '1s': expect.toBeOneOf(['أُوَبَّ', 'أُوَبِّ', 'أُوبَبْ']),
      '2ms': expect.toBeOneOf(['تُوَبَّ', 'تُوَبِّ', 'تُوبَبْ']),
      '2fs': 'تُوَبِّي',
      '3ms': expect.toBeOneOf(['يُوَبَّ', 'يُوَبِّ', 'يُوبَبْ']),
      '3fs': expect.toBeOneOf(['تُوَبَّ', 'تُوَبِّ', 'تُوبَبْ']),
      '2d': 'تُوَبَّا',
      '3md': 'يُوَبَّا',
      '3fd': 'تُوَبَّا',
      '1p': expect.toBeOneOf(['نُوَبَّ', 'نُوَبِّ', 'نُوبَبْ']),
      '2mp': 'تُوَبُّوا',
      '2fp': 'تُوبَبْنَ',
      '3mp': 'يُوَبُّوا',
      '3fp': 'يُوبَبْنَ',
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('wbb-1')!)).toEqualT('وَابّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('wbb-1')!)).toEqualT('مَوْبُوب')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('wbb-1')!))).toEqualT(new Set(['وَبّ', 'وَبُوب', 'وَبُوبَة']))
  })
})
