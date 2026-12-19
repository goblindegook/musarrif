import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('kff-7 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('kff-7')!)).toMatchT({
      '1s': ['اِنْكَفَفْتُ'],
      '2ms': ['اِنْكَفَفْتَ'],
      '2fs': ['اِنْكَفَفْتِ'],
      '3ms': ['اِنْكَفَّ'],
      '3fs': ['اِنْكَفَّتْ'],
      '2d': ['اِنْكَفَفْتُمَا'],
      '3md': ['اِنْكَفَّا'],
      '3fd': ['اِنْكَفَّتَا'],
      '1p': ['اِنْكَفَفْنَا'],
      '2mp': ['اِنْكَفَفْتُمْ'],
      '2fp': ['اِنْكَفَفْتُنَّ'],
      '3mp': ['اِنْكَفُّوا'],
      '3fp': ['اِنْكَفَفْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('kff-7')!, 'indicative')).toMatchT({
      '1s': ['أَنْكَفُّ'],
      '2ms': ['تَنْكَفُّ'],
      '2fs': ['تَنْكَفِّينَ'],
      '3ms': ['يَنْكَفُّ'],
      '3fs': ['تَنْكَفُّ'],
      '2d': ['تَنْكَفَّانِ'],
      '3md': ['يَنْكَفَّانِ'],
      '3fd': ['تَنْكَفَّانِ'],
      '1p': ['نَنْكَفُّ'],
      '2mp': ['تَنْكَفُّونَ'],
      '2fp': ['تَنْكَفِفْنَ'],
      '3mp': ['يَنْكَفُّونَ'],
      '3fp': ['يَنْكَفِفْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('kff-7')!, 'subjunctive')).toMatchT({
      '1s': ['أَنْكَفَّ'],
      '2ms': ['تَنْكَفَّ'],
      '2fs': ['تَنْكَفِّي'],
      '3ms': ['يَنْكَفَّ'],
      '3fs': ['تَنْكَفَّ'],
      '2d': ['تَنْكَفَّا'],
      '3md': ['يَنْكَفَّا'],
      '3fd': ['تَنْكَفَّا'],
      '1p': ['نَنْكَفَّ'],
      '2mp': ['تَنْكَفُّوا'],
      '2fp': ['تَنْكَفِفْنَ'],
      '3mp': ['يَنْكَفُّوا'],
      '3fp': ['يَنْكَفِفْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('kff-7')!, 'jussive')).toMatchT({
      '1s': ['أَنْكَفَّ', 'أَنْكَفِّ', 'أَنْكَفِفْ'],
      '2ms': ['تَنْكَفَّ', 'تَنْكَفِّ', 'تَنْكَفِفْ'],
      '2fs': ['تَنْكَفِّي'],
      '3ms': ['يَنْكَفَّ', 'يَنْكَفِّ', 'يَنْكَفِفْ'],
      '3fs': ['تَنْكَفَّ', 'تَنْكَفِّ', 'تَنْكَفِفْ'],
      '2d': ['تَنْكَفَّا'],
      '3md': ['يَنْكَفَّا'],
      '3fd': ['تَنْكَفَّا'],
      '1p': ['نَنْكَفَّ', 'نَنْكَفِّ', 'نَنْكَفِفْ'],
      '2mp': ['تَنْكَفُّوا'],
      '2fp': ['تَنْكَفِفْنَ'],
      '3mp': ['يَنْكَفُّوا'],
      '3fp': ['يَنْكَفِفْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('kff-7')!)).toMatchObjectT({
      '2ms': ['اِنْكَفَّ', 'اِنْكَفِّ', 'اِنْكَفِفْ'],
      '2fs': ['اِنْكَفِّي'],
      '2d': ['اِنْكَفَّا'],
      '2mp': ['اِنْكَفُّوا'],
      '2fp': ['اِنْكَفِفْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('kff-7')!)).toMatchObjectT({
      '3ms': ['اُنْكُفَّ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('kff-7')!, 'indicative')).toMatchObjectT({
      '3ms': ['يُنْكَفُّ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('kff-7')!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُنْكَفَّ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('kff-7')!, 'jussive')).toMatchObjectT({
      '3ms': ['يُنْكَفَّ', 'يُنْكَفِّ', 'يُنْكَفَفْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('kff-7')!)).toMatchT('مُنْكَفّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('kff-7')!)).toMatchT('مُنْكَفّ')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('kff-7')!))).toMatchT(new Set(['اِنْكِفَاف']))
  })
})
