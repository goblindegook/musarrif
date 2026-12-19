import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('ybs-1-i-i (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('ybs-1-i-i')!)).toMatchT({
      '1s': ['يَبِسْتُ'],
      '2ms': ['يَبِسْتَ'],
      '2fs': ['يَبِسْتِ'],
      '3ms': ['يَبِسَ'],
      '3fs': ['يَبِسَتْ'],
      '2d': ['يَبِسْتُمَا'],
      '3md': ['يَبِسَا'],
      '3fd': ['يَبِسَتَا'],
      '1p': ['يَبِسْنَا'],
      '2mp': ['يَبِسْتُمْ'],
      '2fp': ['يَبِسْتُنَّ'],
      '3mp': ['يَبِسُوا'],
      '3fp': ['يَبِسْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('ybs-1-i-i')!, 'indicative')).toMatchT({
      '1s': ['أَيْبِسُ'],
      '2ms': ['تَيْبِسُ'],
      '2fs': ['تَيْبِسِينَ'],
      '3ms': ['يَيْبِسُ'],
      '3fs': ['تَيْبِسُ'],
      '2d': ['تَيْبِسَانِ'],
      '3md': ['يَيْبِسَانِ'],
      '3fd': ['تَيْبِسَانِ'],
      '1p': ['نَيْبِسُ'],
      '2mp': ['تَيْبِسُونَ'],
      '2fp': ['تَيْبِسْنَ'],
      '3mp': ['يَيْبِسُونَ'],
      '3fp': ['يَيْبِسْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('ybs-1-i-i')!, 'subjunctive')).toMatchT({
      '1s': ['أَيْبِسَ'],
      '2ms': ['تَيْبِسَ'],
      '2fs': ['تَيْبِسِي'],
      '3ms': ['يَيْبِسَ'],
      '3fs': ['تَيْبِسَ'],
      '2d': ['تَيْبِسَا'],
      '3md': ['يَيْبِسَا'],
      '3fd': ['تَيْبِسَا'],
      '1p': ['نَيْبِسَ'],
      '2mp': ['تَيْبِسُوا'],
      '2fp': ['تَيْبِسْنَ'],
      '3mp': ['يَيْبِسُوا'],
      '3fp': ['يَيْبِسْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('ybs-1-i-i')!, 'jussive')).toMatchT({
      '1s': ['أَيْبِسْ'],
      '2ms': ['تَيْبِسْ'],
      '2fs': ['تَيْبِسِي'],
      '3ms': ['يَيْبِسْ'],
      '3fs': ['تَيْبِسْ'],
      '2d': ['تَيْبِسَا'],
      '3md': ['يَيْبِسَا'],
      '3fd': ['تَيْبِسَا'],
      '1p': ['نَيْبِسْ'],
      '2mp': ['تَيْبِسُوا'],
      '2fp': ['تَيْبِسْنَ'],
      '3mp': ['يَيْبِسُوا'],
      '3fp': ['يَيْبِسْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('ybs-1-i-i')!)).toMatchObjectT({
      '2ms': ['اِيبِسْ'],
      '2fs': ['اِيبِسِي'],
      '2d': ['اِيبِسَا'],
      '2mp': ['اِيبِسُوا'],
      '2fp': ['اِيبِسْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('ybs-1-i-i')!)).toMatchObjectT({
      '3ms': ['يُبِسَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('ybs-1-i-i')!, 'indicative')).toMatchObjectT({
      '3ms': ['يُوبَسُ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('ybs-1-i-i')!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُوبَسَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('ybs-1-i-i')!, 'jussive')).toMatchObjectT({
      '3ms': ['يُوبَسْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('ybs-1-i-i')!)).toMatchT('يَابِس')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('ybs-1-i-i')!)).toMatchT('مَيْبُوس')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('ybs-1-i-i')!))).toMatchT(new Set(['يُبْس', 'يَبْس', 'يُبُوسَة', 'يُبُوس']))
  })
})
