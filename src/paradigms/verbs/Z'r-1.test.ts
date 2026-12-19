import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("Z'r-1 (Wiktionary)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("Z'r-1")!)).toMatchT({
      '1s': ['ظَأَرْتُ'],
      '2ms': ['ظَأَرْتَ'],
      '2fs': ['ظَأَرْتِ'],
      '3ms': ['ظَأَرَ'],
      '3fs': ['ظَأَرَتْ'],
      '2d': ['ظَأَرْتُمَا'],
      '3md': ['ظَأَرَا'],
      '3fd': ['ظَأَرَتَا'],
      '1p': ['ظَأَرْنَا'],
      '2mp': ['ظَأَرْتُمْ'],
      '2fp': ['ظَأَرْتُنَّ'],
      '3mp': ['ظَأَرُوا'],
      '3fp': ['ظَأَرْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("Z'r-1")!, 'indicative')).toMatchT({
      '1s': ['أَظْأَرُ'],
      '2ms': ['تَظْأَرُ'],
      '2fs': ['تَظْأَرِينَ'],
      '3ms': ['يَظْأَرُ'],
      '3fs': ['تَظْأَرُ'],
      '2d': ['تَظْأَرَانِ'],
      '3md': ['يَظْأَرَانِ'],
      '3fd': ['تَظْأَرَانِ'],
      '1p': ['نَظْأَرُ'],
      '2mp': ['تَظْأَرُونَ'],
      '2fp': ['تَظْأَرْنَ'],
      '3mp': ['يَظْأَرُونَ'],
      '3fp': ['يَظْأَرْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("Z'r-1")!, 'subjunctive')).toMatchT({
      '1s': ['أَظْأَرَ'],
      '2ms': ['تَظْأَرَ'],
      '2fs': ['تَظْأَرِي'],
      '3ms': ['يَظْأَرَ'],
      '3fs': ['تَظْأَرَ'],
      '2d': ['تَظْأَرَا'],
      '3md': ['يَظْأَرَا'],
      '3fd': ['تَظْأَرَا'],
      '1p': ['نَظْأَرَ'],
      '2mp': ['تَظْأَرُوا'],
      '2fp': ['تَظْأَرْنَ'],
      '3mp': ['يَظْأَرُوا'],
      '3fp': ['يَظْأَرْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("Z'r-1")!, 'jussive')).toMatchT({
      '1s': ['أَظْأَرْ'],
      '2ms': ['تَظْأَرْ'],
      '2fs': ['تَظْأَرِي'],
      '3ms': ['يَظْأَرْ'],
      '3fs': ['تَظْأَرْ'],
      '2d': ['تَظْأَرَا'],
      '3md': ['يَظْأَرَا'],
      '3fd': ['تَظْأَرَا'],
      '1p': ['نَظْأَرْ'],
      '2mp': ['تَظْأَرُوا'],
      '2fp': ['تَظْأَرْنَ'],
      '3mp': ['يَظْأَرُوا'],
      '3fp': ['يَظْأَرْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("Z'r-1")!)).toMatchObjectT({
      '2ms': ['اِظْأَرْ'],
      '2fs': ['اِظْأَرِي'],
      '2d': ['اِظْأَرَا'],
      '2mp': ['اِظْأَرُوا'],
      '2fp': ['اِظْأَرْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("Z'r-1")!)).toMatchT({
      '1s': ['ظُئِرْتُ'],
      '2ms': ['ظُئِرْتَ'],
      '2fs': ['ظُئِرْتِ'],
      '3ms': ['ظُئِرَ'],
      '3fs': ['ظُئِرَتْ'],
      '2d': ['ظُئِرْتُمَا'],
      '3md': ['ظُئِرَا'],
      '3fd': ['ظُئِرَتَا'],
      '1p': ['ظُئِرْنَا'],
      '2mp': ['ظُئِرْتُمْ'],
      '2fp': ['ظُئِرْتُنَّ'],
      '3mp': ['ظُئِرُوا'],
      '3fp': ['ظُئِرْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("Z'r-1")!, 'indicative')).toMatchT({
      '1s': ['أُظْأَرُ'],
      '2ms': ['تُظْأَرُ'],
      '2fs': ['تُظْأَرِينَ'],
      '3ms': ['يُظْأَرُ'],
      '3fs': ['تُظْأَرُ'],
      '2d': ['تُظْأَرَانِ'],
      '3md': ['يُظْأَرَانِ'],
      '3fd': ['تُظْأَرَانِ'],
      '1p': ['نُظْأَرُ'],
      '2mp': ['تُظْأَرُونَ'],
      '2fp': ['تُظْأَرْنَ'],
      '3mp': ['يُظْأَرُونَ'],
      '3fp': ['يُظْأَرْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("Z'r-1")!, 'subjunctive')).toMatchT({
      '1s': ['أُظْأَرَ'],
      '2ms': ['تُظْأَرَ'],
      '2fs': ['تُظْأَرِي'],
      '3ms': ['يُظْأَرَ'],
      '3fs': ['تُظْأَرَ'],
      '2d': ['تُظْأَرَا'],
      '3md': ['يُظْأَرَا'],
      '3fd': ['تُظْأَرَا'],
      '1p': ['نُظْأَرَ'],
      '2mp': ['تُظْأَرُوا'],
      '2fp': ['تُظْأَرْنَ'],
      '3mp': ['يُظْأَرُوا'],
      '3fp': ['يُظْأَرْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("Z'r-1")!, 'jussive')).toMatchT({
      '1s': ['أُظْأَرْ'],
      '2ms': ['تُظْأَرْ'],
      '2fs': ['تُظْأَرِي'],
      '3ms': ['يُظْأَرْ'],
      '3fs': ['تُظْأَرْ'],
      '2d': ['تُظْأَرَا'],
      '3md': ['يُظْأَرَا'],
      '3fd': ['تُظْأَرَا'],
      '1p': ['نُظْأَرْ'],
      '2mp': ['تُظْأَرُوا'],
      '2fp': ['تُظْأَرْنَ'],
      '3mp': ['يُظْأَرُوا'],
      '3fp': ['يُظْأَرْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("Z'r-1")!)).toMatchT('ظَائِر')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("Z'r-1")!)).toMatchT('مَظْؤُور')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById("Z'r-1")!))).toMatchT(new Set(['ظَأْر', 'ظِئَار']))
  })
})
