import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('mrr-10 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('mrr-10')!)).toMatchT({
      '1s': ['اِسْتَمَرَّيْتُ', 'اِسْتَمْرَرْتُ'],
      '2ms': ['اِسْتَمَرَّيْتَ', 'اِسْتَمْرَرْتَ'],
      '2fs': ['اِسْتَمَرَّيْتِ', 'اِسْتَمْرَرْتِ'],
      '3ms': ['اِسْتَمَرَّ'],
      '3fs': ['اِسْتَمَرَّتْ'],
      '2d': ['اِسْتَمَرَّيْتُمَا', 'اِسْتَمْرَرْتُمَا'],
      '3md': ['اِسْتَمَرَّا'],
      '3fd': ['اِسْتَمَرَّتَا'],
      '1p': ['اِسْتَمَرَّيْنَا', 'اِسْتَمْرَرْنَا'],
      '2mp': ['اِسْتَمَرَّيْتُمْ', 'اِسْتَمْرَرْتُمْ'],
      '2fp': ['اِسْتَمَرَّيْتُنَّ', 'اِسْتَمْرَرْتُنَّ'],
      '3mp': ['اِسْتَمَرُّوا'],
      '3fp': ['اِسْتَمْرَرْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('mrr-10')!, 'indicative')).toMatchT({
      '1s': ['أَسْتَمِرُّ'],
      '2ms': ['تَسْتَمِرُّ'],
      '2fs': ['تَسْتَمِرِّينَ'],
      '3ms': ['يَسْتَمِرُّ'],
      '3fs': ['تَسْتَمِرُّ'],
      '2d': ['تَسْتَمِرَّانِ'],
      '3md': ['يَسْتَمِرَّانِ'],
      '3fd': ['تَسْتَمِرَّانِ'],
      '1p': ['نَسْتَمِرُّ'],
      '2mp': ['تَسْتَمِرُّونَ'],
      '2fp': ['تَسْتَمْرِرْنَ'],
      '3mp': ['يَسْتَمِرُّونَ'],
      '3fp': ['يَسْتَمْرِرْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('mrr-10')!, 'subjunctive')).toMatchT({
      '1s': ['أَسْتَمِرَّ'],
      '2ms': ['تَسْتَمِرَّ'],
      '2fs': ['تَسْتَمِرِّي'],
      '3ms': ['يَسْتَمِرَّ'],
      '3fs': ['تَسْتَمِرَّ'],
      '2d': ['تَسْتَمِرَّا'],
      '3md': ['يَسْتَمِرَّا'],
      '3fd': ['تَسْتَمِرَّا'],
      '1p': ['نَسْتَمِرَّ'],
      '2mp': ['تَسْتَمِرُّوا'],
      '2fp': ['تَسْتَمْرِرْنَ'],
      '3mp': ['يَسْتَمِرُّوا'],
      '3fp': ['يَسْتَمْرِرْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('mrr-10')!, 'jussive')).toMatchT({
      '1s': ['أَسْتَمِرَّ', 'أَسْتَمِرِّ', 'أَسْتَمْرِرْ'],
      '2ms': ['تَسْتَمِرَّ', 'تَسْتَمِرِّ', 'تَسْتَمْرِرْ'],
      '2fs': ['تَسْتَمِرِّي'],
      '3ms': ['يَسْتَمِرَّ', 'يَسْتَمِرِّ', 'يَسْتَمْرِرْ'],
      '3fs': ['تَسْتَمِرَّ', 'تَسْتَمِرِّ', 'تَسْتَمْرِرْ'],
      '2d': ['تَسْتَمِرَّا'],
      '3md': ['يَسْتَمِرَّا'],
      '3fd': ['تَسْتَمِرَّا'],
      '1p': ['نَسْتَمِرَّ', 'نَسْتَمِرِّ', 'نَسْتَمْرِرْ'],
      '2mp': ['تَسْتَمِرُّوا'],
      '2fp': ['تَسْتَمْرِرْنَ'],
      '3mp': ['يَسْتَمِرُّوا'],
      '3fp': ['يَسْتَمْرِرْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('mrr-10')!)).toMatchObjectT({
      '2ms': ['اِسْتَمِرَّ', 'اِسْتَمِرِّ', 'اِسْتَمْرِرْ'],
      '2fs': ['اِسْتَمِرِّي'],
      '2d': ['اِسْتَمِرَّا'],
      '2mp': ['اِسْتَمِرُّوا'],
      '2fp': ['اِسْتَمْرِرْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('mrr-10')!)).toMatchT({
      '1s': ['اُسْتُمْرِرْتُ'],
      '2ms': ['اُسْتُمْرِرْتَ'],
      '2fs': ['اُسْتُمْرِرْتِ'],
      '3ms': ['اُسْتُمِرَّ'],
      '3fs': ['اُسْتُمِرَّتْ'],
      '2d': ['اُسْتُمْرِرْتُمَا'],
      '3md': ['اُسْتُمِرَّا'],
      '3fd': ['اُسْتُمِرَّتَا'],
      '1p': ['اُسْتُمْرِرْنَا'],
      '2mp': ['اُسْتُمْرِرْتُمْ'],
      '2fp': ['اُسْتُمْرِرْتُنَّ'],
      '3mp': ['اُسْتُمِرُّوا'],
      '3fp': ['اُسْتُمْرِرْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('mrr-10')!, 'indicative')).toMatchT({
      '1s': ['أُسْتَمَرُّ'],
      '2ms': ['تُسْتَمَرُّ'],
      '2fs': ['تُسْتَمَرِّينَ'],
      '3ms': ['يُسْتَمَرُّ'],
      '3fs': ['تُسْتَمَرُّ'],
      '2d': ['تُسْتَمَرَّانِ'],
      '3md': ['يُسْتَمَرَّانِ'],
      '3fd': ['تُسْتَمَرَّانِ'],
      '1p': ['نُسْتَمَرُّ'],
      '2mp': ['تُسْتَمَرُّونَ'],
      '2fp': ['تُسْتَمْرَرْنَ'],
      '3mp': ['يُسْتَمَرُّونَ'],
      '3fp': ['يُسْتَمْرَرْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('mrr-10')!, 'subjunctive')).toMatchT({
      '1s': ['أُسْتَمَرَّ'],
      '2ms': ['تُسْتَمَرَّ'],
      '2fs': ['تُسْتَمَرِّي'],
      '3ms': ['يُسْتَمَرَّ'],
      '3fs': ['تُسْتَمَرَّ'],
      '2d': ['تُسْتَمَرَّا'],
      '3md': ['يُسْتَمَرَّا'],
      '3fd': ['تُسْتَمَرَّا'],
      '1p': ['نُسْتَمَرَّ'],
      '2mp': ['تُسْتَمَرُّوا'],
      '2fp': ['تُسْتَمْرَرْنَ'],
      '3mp': ['يُسْتَمَرُّوا'],
      '3fp': ['يُسْتَمْرَرْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('mrr-10')!, 'jussive')).toMatchT({
      '1s': ['أُسْتَمَرَّ', 'أُسْتَمَرِّ', 'أُسْتَمْرَرْ'],
      '2ms': ['تُسْتَمَرَّ', 'تُسْتَمَرِّ', 'تُسْتَمْرَرْ'],
      '2fs': ['تُسْتَمَرِّي'],
      '3ms': ['يُسْتَمَرَّ', 'يُسْتَمَرِّ', 'يُسْتَمْرَرْ'],
      '3fs': ['تُسْتَمَرَّ', 'تُسْتَمَرِّ', 'تُسْتَمْرَرْ'],
      '2d': ['تُسْتَمَرَّا'],
      '3md': ['يُسْتَمَرَّا'],
      '3fd': ['تُسْتَمَرَّا'],
      '1p': ['نُسْتَمَرَّ', 'نُسْتَمَرِّ', 'نُسْتَمْرَرْ'],
      '2mp': ['تُسْتَمَرُّوا'],
      '2fp': ['تُسْتَمْرَرْنَ'],
      '3mp': ['يُسْتَمَرُّوا'],
      '3fp': ['يُسْتَمْرَرْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('mrr-10')!)).toMatchT('مُسْتَمِرّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('mrr-10')!)).toMatchT('مُسْتَمَرّ')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('mrr-10')!))).toMatchT(new Set(['اِسْتِمْرَار']))
  })
})
