import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('mTT-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('mTT-1')!)).toEqualT({
      '1s': 'مَطَطْتُ',
      '2ms': 'مَطَطْتَ',
      '2fs': 'مَطَطْتِ',
      '3ms': 'مَطَّ',
      '3fs': 'مَطَّتْ',
      '2d': 'مَطَطْتُمَا',
      '3md': 'مَطَّا',
      '3fd': 'مَطَّتَا',
      '1p': 'مَطَطْنَا',
      '2mp': 'مَطَطْتُمْ',
      '2fp': 'مَطَطْتُنَّ',
      '3mp': 'مَطُّوا',
      '3fp': 'مَطَطْنَ',
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('mTT-1')!, 'indicative')).toEqualT({
      '1s': 'أَمُطُّ',
      '2ms': 'تَمُطُّ',
      '2fs': 'تَمُطِّينَ',
      '3ms': 'يَمُطُّ',
      '3fs': 'تَمُطُّ',
      '2d': 'تَمُطَّانِ',
      '3md': 'يَمُطَّانِ',
      '3fd': 'تَمُطَّانِ',
      '1p': 'نَمُطُّ',
      '2mp': 'تَمُطُّونَ',
      '2fp': 'تَمْطُطْنَ',
      '3mp': 'يَمُطُّونَ',
      '3fp': 'يَمْطُطْنَ',
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('mTT-1')!, 'subjunctive')).toEqualT({
      '1s': 'أَمُطَّ',
      '2ms': 'تَمُطَّ',
      '2fs': 'تَمُطِّي',
      '3ms': 'يَمُطَّ',
      '3fs': 'تَمُطَّ',
      '2d': 'تَمُطَّا',
      '3md': 'يَمُطَّا',
      '3fd': 'تَمُطَّا',
      '1p': 'نَمُطَّ',
      '2mp': 'تَمُطُّوا',
      '2fp': 'تَمْطُطْنَ',
      '3mp': 'يَمُطُّوا',
      '3fp': 'يَمْطُطْنَ',
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('mTT-1')!, 'jussive')).toEqualT({
      '1s': expect.toBeOneOf(['أَمُطَّ', 'أَمُطِّ', 'أَمْطُطْ']),
      '2ms': expect.toBeOneOf(['تَمُطَّ', 'تَمُطِّ', 'تَمْطُطْ']),
      '2fs': 'تَمُطِّي',
      '3ms': expect.toBeOneOf(['يَمُطَّ', 'يَمُطِّ', 'يَمْطُطْ']),
      '3fs': expect.toBeOneOf(['تَمُطَّ', 'تَمُطِّ', 'تَمْطُطْ']),
      '2d': 'تَمُطَّا',
      '3md': 'يَمُطَّا',
      '3fd': 'تَمُطَّا',
      '1p': expect.toBeOneOf(['نَمُطَّ', 'نَمُطِّ', 'نَمْطُطْ']),
      '2mp': 'تَمُطُّوا',
      '2fp': 'تَمْطُطْنَ',
      '3mp': 'يَمُطُّوا',
      '3fp': 'يَمْطُطْنَ',
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('mTT-1')!)).toMatchObjectT({
      '2ms': expect.toBeOneOf(['مُطَّ', 'مُطِّ', 'اُمْطُطْ']),
      '2fs': 'مُطِّي',
      '2d': 'مُطَّا',
      '2mp': 'مُطُّوا',
      '2fp': 'اُمْطُطْنَ',
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('mTT-1')!)).toEqualT({
      '1s': 'مُطِطْتُ',
      '2ms': 'مُطِطْتَ',
      '2fs': 'مُطِطْتِ',
      '3ms': 'مُطَّ',
      '3fs': 'مُطَّتْ',
      '2d': 'مُطِطْتُمَا',
      '3md': 'مُطَّا',
      '3fd': 'مُطَّتَا',
      '1p': 'مُطِطْنَا',
      '2mp': 'مُطِطْتُمْ',
      '2fp': 'مُطِطْتُنَّ',
      '3mp': 'مُطُّوا',
      '3fp': 'مُطِطْنَ',
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('mTT-1')!, 'indicative')).toEqualT({
      '1s': 'أُمَطُّ',
      '2ms': 'تُمَطُّ',
      '2fs': 'تُمَطِّينَ',
      '3ms': 'يُمَطُّ',
      '3fs': 'تُمَطُّ',
      '2d': 'تُمَطَّانِ',
      '3md': 'يُمَطَّانِ',
      '3fd': 'تُمَطَّانِ',
      '1p': 'نُمَطُّ',
      '2mp': 'تُمَطُّونَ',
      '2fp': 'تُمْطَطْنَ',
      '3mp': 'يُمَطُّونَ',
      '3fp': 'يُمْطَطْنَ',
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('mTT-1')!, 'subjunctive')).toEqualT({
      '1s': 'أُمَطَّ',
      '2ms': 'تُمَطَّ',
      '2fs': 'تُمَطِّي',
      '3ms': 'يُمَطَّ',
      '3fs': 'تُمَطَّ',
      '2d': 'تُمَطَّا',
      '3md': 'يُمَطَّا',
      '3fd': 'تُمَطَّا',
      '1p': 'نُمَطَّ',
      '2mp': 'تُمَطُّوا',
      '2fp': 'تُمْطَطْنَ',
      '3mp': 'يُمَطُّوا',
      '3fp': 'يُمْطَطْنَ',
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('mTT-1')!, 'jussive')).toEqualT({
      '1s': expect.toBeOneOf(['أُمَطَّ', 'أُمَطِّ', 'أُمْطَطْ']),
      '2ms': expect.toBeOneOf(['تُمَطَّ', 'تُمَطِّ', 'تُمْطَطْ']),
      '2fs': 'تُمَطِّي',
      '3ms': expect.toBeOneOf(['يُمَطَّ', 'يُمَطِّ', 'يُمْطَطْ']),
      '3fs': expect.toBeOneOf(['تُمَطَّ', 'تُمَطِّ', 'تُمْطَطْ']),
      '2d': 'تُمَطَّا',
      '3md': 'يُمَطَّا',
      '3fd': 'تُمَطَّا',
      '1p': expect.toBeOneOf(['نُمَطَّ', 'نُمَطِّ', 'نُمْطَطْ']),
      '2mp': 'تُمَطُّوا',
      '2fp': 'تُمْطَطْنَ',
      '3mp': 'يُمَطُّوا',
      '3fp': 'يُمْطَطْنَ',
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('mTT-1')!)).toEqualT('مَاطّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('mTT-1')!)).toEqualT('مَمْطُوط')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('mTT-1')!))).toEqualT(new Set(['مَطّ']))
  })
})
