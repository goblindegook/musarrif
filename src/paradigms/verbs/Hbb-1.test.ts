import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('Hbb-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('Hbb-1')!)).toMatchT({
      '1s': ['حَبَبْتُ'],
      '2ms': ['حَبَبْتَ'],
      '2fs': ['حَبَبْتِ'],
      '3ms': ['حَبَّ'],
      '3fs': ['حَبَّتْ'],
      '2d': ['حَبَبْتُمَا'],
      '3md': ['حَبَّا'],
      '3fd': ['حَبَّتَا'],
      '1p': ['حَبَبْنَا'],
      '2mp': ['حَبَبْتُمْ'],
      '2fp': ['حَبَبْتُنَّ'],
      '3mp': ['حَبُّوا'],
      '3fp': ['حَبَبْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('Hbb-1')!, 'indicative')).toMatchT({
      '1s': ['أَحِبُّ'],
      '2ms': ['تَحِبُّ'],
      '2fs': ['تَحِبِّينَ'],
      '3ms': ['يَحِبُّ'],
      '3fs': ['تَحِبُّ'],
      '2d': ['تَحِبَّانِ'],
      '3md': ['يَحِبَّانِ'],
      '3fd': ['تَحِبَّانِ'],
      '1p': ['نَحِبُّ'],
      '2mp': ['تَحِبُّونَ'],
      '2fp': ['تَحْبِبْنَ'],
      '3mp': ['يَحِبُّونَ'],
      '3fp': ['يَحْبِبْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('Hbb-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَحِبَّ'],
      '2ms': ['تَحِبَّ'],
      '2fs': ['تَحِبِّي'],
      '3ms': ['يَحِبَّ'],
      '3fs': ['تَحِبَّ'],
      '2d': ['تَحِبَّا'],
      '3md': ['يَحِبَّا'],
      '3fd': ['تَحِبَّا'],
      '1p': ['نَحِبَّ'],
      '2mp': ['تَحِبُّوا'],
      '2fp': ['تَحْبِبْنَ'],
      '3mp': ['يَحِبُّوا'],
      '3fp': ['يَحْبِبْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('Hbb-1')!, 'jussive')).toMatchT({
      '1s': ['أَحِبَّ', 'أَحِبِّ', 'أَحْبِبْ'],
      '2ms': ['تَحِبَّ', 'تَحِبِّ', 'تَحْبِبْ'],
      '2fs': ['تَحِبِّي'],
      '3ms': ['يَحِبَّ', 'يَحِبِّ', 'يَحْبِبْ'],
      '3fs': ['تَحِبَّ', 'تَحِبِّ', 'تَحْبِبْ'],
      '2d': ['تَحِبَّا'],
      '3md': ['يَحِبَّا'],
      '3fd': ['تَحِبَّا'],
      '1p': ['نَحِبَّ', 'نَحِبِّ', 'نَحْبِبْ'],
      '2mp': ['تَحِبُّوا'],
      '2fp': ['تَحْبِبْنَ'],
      '3mp': ['يَحِبُّوا'],
      '3fp': ['يَحْبِبْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('Hbb-1')!)).toMatchObjectT({
      '2ms': ['حِبَّ', 'حِبِّ', 'اِحْبِبْ'],
      '2fs': ['حِبِّي'],
      '2d': ['حِبَّا'],
      '2mp': ['حِبُّوا'],
      '2fp': ['اِحْبِبْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('Hbb-1')!)).toMatchT({
      '1s': ['حُبِبْتُ'],
      '2ms': ['حُبِبْتَ'],
      '2fs': ['حُبِبْتِ'],
      '3ms': ['حُبَّ'],
      '3fs': ['حُبَّتْ'],
      '2d': ['حُبِبْتُمَا'],
      '3md': ['حُبَّا'],
      '3fd': ['حُبَّتَا'],
      '1p': ['حُبِبْنَا'],
      '2mp': ['حُبِبْتُمْ'],
      '2fp': ['حُبِبْتُنَّ'],
      '3mp': ['حُبُّوا'],
      '3fp': ['حُبِبْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('Hbb-1')!, 'indicative')).toMatchT({
      '1s': ['أُحَبُّ'],
      '2ms': ['تُحَبُّ'],
      '2fs': ['تُحَبِّينَ'],
      '3ms': ['يُحَبُّ'],
      '3fs': ['تُحَبُّ'],
      '2d': ['تُحَبَّانِ'],
      '3md': ['يُحَبَّانِ'],
      '3fd': ['تُحَبَّانِ'],
      '1p': ['نُحَبُّ'],
      '2mp': ['تُحَبُّونَ'],
      '2fp': ['تُحْبَبْنَ'],
      '3mp': ['يُحَبُّونَ'],
      '3fp': ['يُحْبَبْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Hbb-1')!, 'subjunctive')).toMatchT({
      '1s': ['أُحَبَّ'],
      '2ms': ['تُحَبَّ'],
      '2fs': ['تُحَبِّي'],
      '3ms': ['يُحَبَّ'],
      '3fs': ['تُحَبَّ'],
      '2d': ['تُحَبَّا'],
      '3md': ['يُحَبَّا'],
      '3fd': ['تُحَبَّا'],
      '1p': ['نُحَبَّ'],
      '2mp': ['تُحَبُّوا'],
      '2fp': ['تُحْبَبْنَ'],
      '3mp': ['يُحَبُّوا'],
      '3fp': ['يُحْبَبْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Hbb-1')!, 'jussive')).toMatchT({
      '1s': ['أُحَبَّ', 'أُحَبِّ', 'أُحْبَبْ'],
      '2ms': ['تُحَبَّ', 'تُحَبِّ', 'تُحْبَبْ'],
      '2fs': ['تُحَبِّي'],
      '3ms': ['يُحَبَّ', 'يُحَبِّ', 'يُحْبَبْ'],
      '3fs': ['تُحَبَّ', 'تُحَبِّ', 'تُحْبَبْ'],
      '2d': ['تُحَبَّا'],
      '3md': ['يُحَبَّا'],
      '3fd': ['تُحَبَّا'],
      '1p': ['نُحَبَّ', 'نُحَبِّ', 'نُحْبَبْ'],
      '2mp': ['تُحَبُّوا'],
      '2fp': ['تُحْبَبْنَ'],
      '3mp': ['يُحَبُّوا'],
      '3fp': ['يُحْبَبْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('Hbb-1')!)).toMatchT('حَابّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('Hbb-1')!)).toMatchT('مَحْبُوب')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('Hbb-1')!))).toMatchT(new Set(['حُبّ', 'مَحَبَّة']))
  })
})
