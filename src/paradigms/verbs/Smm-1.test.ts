import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('Smm-1 (Reverso)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('Smm-1')!)).toMatchT({
      '1s': ['صَمَمْتُ'],
      '2ms': ['صَمَمْتَ'],
      '2fs': ['صَمَمْتِ'],
      '3ms': ['صَمَّ'],
      '3fs': ['صَمَّتْ'],
      '2d': ['صَمَمْتُمَا'],
      '3md': ['صَمَّا'],
      '3fd': ['صَمَّتَا'],
      '1p': ['صَمَمْنَا'],
      '2mp': ['صَمَمْتُمْ'],
      '2fp': ['صَمَمْتُنَّ'],
      '3mp': ['صَمُّوا'],
      '3fp': ['صَمَمْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('Smm-1')!, 'indicative')).toMatchT({
      '1s': ['أَصُمُّ'],
      '2ms': ['تَصُمُّ'],
      '2fs': ['تَصُمِّينَ'],
      '3ms': ['يَصُمُّ'],
      '3fs': ['تَصُمُّ'],
      '2d': ['تَصُمَّانِ'],
      '3md': ['يَصُمَّانِ'],
      '3fd': ['تَصُمَّانِ'],
      '1p': ['نَصُمُّ'],
      '2mp': ['تَصُمُّونَ'],
      '2fp': ['تَصْمُمْنَ'],
      '3mp': ['يَصُمُّونَ'],
      '3fp': ['يَصْمُمْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('Smm-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَصُمَّ'],
      '2ms': ['تَصُمَّ'],
      '2fs': ['تَصُمِّي'],
      '3ms': ['يَصُمَّ'],
      '3fs': ['تَصُمَّ'],
      '2d': ['تَصُمَّا'],
      '3md': ['يَصُمَّا'],
      '3fd': ['تَصُمَّا'],
      '1p': ['نَصُمَّ'],
      '2mp': ['تَصُمُّوا'],
      '2fp': ['تَصْمُمْنَ'],
      '3mp': ['يَصُمُّوا'],
      '3fp': ['يَصْمُمْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('Smm-1')!, 'jussive')).toMatchT({
      '1s': ['أَصُمَّ', 'أَصُمِّ', 'أَصْمُمْ'],
      '2ms': ['تَصُمَّ', 'تَصُمِّ', 'تَصْمُمْ'],
      '2fs': ['تَصُمِّي'],
      '3ms': ['يَصُمَّ', 'يَصُمِّ', 'يَصْمُمْ'],
      '3fs': ['تَصُمَّ', 'تَصُمِّ', 'تَصْمُمْ'],
      '2d': ['تَصُمَّا'],
      '3md': ['يَصُمَّا'],
      '3fd': ['تَصُمَّا'],
      '1p': ['نَصُمَّ', 'نَصُمِّ', 'نَصْمُمْ'],
      '2mp': ['تَصُمُّوا'],
      '2fp': ['تَصْمُمْنَ'],
      '3mp': ['يَصُمُّوا'],
      '3fp': ['يَصْمُمْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('Smm-1')!)).toMatchObjectT({
      '2ms': ['صُمَّ', 'صُمِّ', 'اُصْمُمْ'],
      '2fs': ['صُمِّي'],
      '2d': ['صُمَّا'],
      '2mp': ['صُمُّوا'],
      '2fp': ['اُصْمُمْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('Smm-1')!)).toMatchT({
      '1s': ['صُمِمْتُ'],
      '2ms': ['صُمِمْتَ'],
      '2fs': ['صُمِمْتِ'],
      '3ms': ['صُمَّ'],
      '3fs': ['صُمَّتْ'],
      '2d': ['صُمِمْتُمَا'],
      '3md': ['صُمَّا'],
      '3fd': ['صُمَّتَا'],
      '1p': ['صُمِمْنَا'],
      '2mp': ['صُمِمْتُمْ'],
      '2fp': ['صُمِمْتُنَّ'],
      '3mp': ['صُمُّوا'],
      '3fp': ['صُمِمْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('Smm-1')!, 'indicative')).toMatchT({
      '1s': ['أُصَمُّ'],
      '2ms': ['تُصَمُّ'],
      '2fs': ['تُصَمِّينَ'],
      '3ms': ['يُصَمُّ'],
      '3fs': ['تُصَمُّ'],
      '2d': ['تُصَمَّانِ'],
      '3md': ['يُصَمَّانِ'],
      '3fd': ['تُصَمَّانِ'],
      '1p': ['نُصَمُّ'],
      '2mp': ['تُصَمُّونَ'],
      '2fp': ['تُصْمَمْنَ'],
      '3mp': ['يُصَمُّونَ'],
      '3fp': ['يُصْمَمْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Smm-1')!, 'subjunctive')).toMatchT({
      '1s': ['أُصَمَّ'],
      '2ms': ['تُصَمَّ'],
      '2fs': ['تُصَمِّي'],
      '3ms': ['يُصَمَّ'],
      '3fs': ['تُصَمَّ'],
      '2d': ['تُصَمَّا'],
      '3md': ['يُصَمَّا'],
      '3fd': ['تُصَمَّا'],
      '1p': ['نُصَمَّ'],
      '2mp': ['تُصَمُّوا'],
      '2fp': ['تُصْمَمْنَ'],
      '3mp': ['يُصَمُّوا'],
      '3fp': ['يُصْمَمْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Smm-1')!, 'jussive')).toMatchT({
      '1s': ['أُصَمَّ', 'أُصَمِّ', 'أُصْمَمْ'],
      '2ms': ['تُصَمَّ', 'تُصَمِّ', 'تُصْمَمْ'],
      '2fs': ['تُصَمِّي'],
      '3ms': ['يُصَمَّ', 'يُصَمِّ', 'يُصْمَمْ'],
      '3fs': ['تُصَمَّ', 'تُصَمِّ', 'تُصْمَمْ'],
      '2d': ['تُصَمَّا'],
      '3md': ['يُصَمَّا'],
      '3fd': ['تُصَمَّا'],
      '1p': ['نُصَمَّ', 'نُصَمِّ', 'نُصْمَمْ'],
      '2mp': ['تُصَمُّوا'],
      '2fp': ['تُصْمَمْنَ'],
      '3mp': ['يُصَمُّوا'],
      '3fp': ['يُصْمَمْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('Smm-1')!)).toMatchT('صَامّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('Smm-1')!)).toMatchT('مَصْمُوم')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('Smm-1')!))).toMatchT(new Set(['صَمَم', 'صَمَام', 'صَمّ', 'صُمّ']))
  })
})
