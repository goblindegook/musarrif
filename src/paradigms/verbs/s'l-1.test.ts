import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("s'l-1 (Wiktionary)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("s'l-1")!)).toMatchT({
      '1s': ['سَأَلْتُ'],
      '2ms': ['سَأَلْتَ'],
      '2fs': ['سَأَلْتِ'],
      '3ms': ['سَأَلَ'],
      '3fs': ['سَأَلَتْ'],
      '2d': ['سَأَلْتُمَا'],
      '3md': ['سَأَلَا'],
      '3fd': ['سَأَلَتَا'],
      '1p': ['سَأَلْنَا'],
      '2mp': ['سَأَلْتُمْ'],
      '2fp': ['سَأَلْتُنَّ'],
      '3mp': ['سَأَلُوا'],
      '3fp': ['سَأَلْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("s'l-1")!, 'indicative')).toMatchT({
      '1s': ['أَسْأَلُ'],
      '2ms': ['تَسْأَلُ'],
      '2fs': ['تَسْأَلِينَ'],
      '3ms': ['يَسْأَلُ'],
      '3fs': ['تَسْأَلُ'],
      '2d': ['تَسْأَلَانِ'],
      '3md': ['يَسْأَلَانِ'],
      '3fd': ['تَسْأَلَانِ'],
      '1p': ['نَسْأَلُ'],
      '2mp': ['تَسْأَلُونَ'],
      '2fp': ['تَسْأَلْنَ'],
      '3mp': ['يَسْأَلُونَ'],
      '3fp': ['يَسْأَلْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("s'l-1")!, 'subjunctive')).toMatchT({
      '1s': ['أَسْأَلَ'],
      '2ms': ['تَسْأَلَ'],
      '2fs': ['تَسْأَلِي'],
      '3ms': ['يَسْأَلَ'],
      '3fs': ['تَسْأَلَ'],
      '2d': ['تَسْأَلَا'],
      '3md': ['يَسْأَلَا'],
      '3fd': ['تَسْأَلَا'],
      '1p': ['نَسْأَلَ'],
      '2mp': ['تَسْأَلُوا'],
      '2fp': ['تَسْأَلْنَ'],
      '3mp': ['يَسْأَلُوا'],
      '3fp': ['يَسْأَلْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("s'l-1")!, 'jussive')).toMatchT({
      '1s': ['أَسْأَلْ', 'أَسَلْ'],
      '2ms': ['تَسْأَلْ', 'تَسَلْ'],
      '2fs': ['تَسْأَلِي', 'تَسَلِي'],
      '3ms': ['يَسْأَلْ', 'يَسَلْ'],
      '3fs': ['تَسْأَلْ', 'تَسَلْ'],
      '2d': ['تَسْأَلَا', 'تَسَلَا'],
      '3md': ['يَسْأَلَا', 'يَسَلَا'],
      '3fd': ['تَسْأَلَا', 'تَسَلَا'],
      '1p': ['نَسْأَلْ', 'نَسَلْ'],
      '2mp': ['تَسْأَلُوا', 'تَسَلُوا'],
      '2fp': ['تَسْأَلْنَ', 'تَسَلْنَ'],
      '3mp': ['يَسْأَلُوا', 'يَسَلُوا'],
      '3fp': ['يَسْأَلْنَ', 'يَسَلْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("s'l-1")!)).toMatchObjectT({
      '2ms': ['اِسْأَلْ', 'سَلْ'],
      '2fs': ['اِسْأَلِي', 'سَلِي'],
      '2d': ['اِسْأَلَا', 'سَلَا'],
      '2mp': ['اِسْأَلُوا', 'سَلُوا'],
      '2fp': ['اِسْأَلْنَ', 'سَلْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("s'l-1")!)).toMatchT({
      '1s': ['سُئِلْتُ'],
      '2ms': ['سُئِلْتَ'],
      '2fs': ['سُئِلْتِ'],
      '3ms': ['سُئِلَ'],
      '3fs': ['سُئِلَتْ'],
      '2d': ['سُئِلْتُمَا'],
      '3md': ['سُئِلَا'],
      '3fd': ['سُئِلَتَا'],
      '1p': ['سُئِلْنَا'],
      '2mp': ['سُئِلْتُمْ'],
      '2fp': ['سُئِلْتُنَّ'],
      '3mp': ['سُئِلُوا'],
      '3fp': ['سُئِلْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("s'l-1")!, 'indicative')).toMatchT({
      '1s': ['أُسْأَلُ'],
      '2ms': ['تُسْأَلُ'],
      '2fs': ['تُسْأَلِينَ'],
      '3ms': ['يُسْأَلُ'],
      '3fs': ['تُسْأَلُ'],
      '2d': ['تُسْأَلَانِ'],
      '3md': ['يُسْأَلَانِ'],
      '3fd': ['تُسْأَلَانِ'],
      '1p': ['نُسْأَلُ'],
      '2mp': ['تُسْأَلُونَ'],
      '2fp': ['تُسْأَلْنَ'],
      '3mp': ['يُسْأَلُونَ'],
      '3fp': ['يُسْأَلْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("s'l-1")!, 'subjunctive')).toMatchT({
      '1s': ['أُسْأَلَ'],
      '2ms': ['تُسْأَلَ'],
      '2fs': ['تُسْأَلِي'],
      '3ms': ['يُسْأَلَ'],
      '3fs': ['تُسْأَلَ'],
      '2d': ['تُسْأَلَا'],
      '3md': ['يُسْأَلَا'],
      '3fd': ['تُسْأَلَا'],
      '1p': ['نُسْأَلَ'],
      '2mp': ['تُسْأَلُوا'],
      '2fp': ['تُسْأَلْنَ'],
      '3mp': ['يُسْأَلُوا'],
      '3fp': ['يُسْأَلْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("s'l-1")!, 'jussive')).toMatchT({
      '1s': ['أُسْأَلْ', 'أُسَلْ'],
      '2ms': ['تُسْأَلْ', 'تُسَلْ'],
      '2fs': ['تُسْأَلِي', 'تُسَلِي'],
      '3ms': ['يُسْأَلْ', 'يُسَلْ'],
      '3fs': ['تُسْأَلْ', 'تُسَلْ'],
      '2d': ['تُسْأَلَا', 'تُسَلَا'],
      '3md': ['يُسْأَلَا', 'يُسَلَا'],
      '3fd': ['تُسْأَلَا', 'تُسَلَا'],
      '1p': ['نُسْأَلْ', 'نُسَلْ'],
      '2mp': ['تُسْأَلُوا', 'تُسَلُوا'],
      '2fp': ['تُسْأَلْنَ', 'تُسَلْنَ'],
      '3mp': ['يُسْأَلُوا', 'يُسَلُوا'],
      '3fp': ['يُسْأَلْنَ', 'يُسَلْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("s'l-1")!)).toMatchT('سَائِل')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("s'l-1")!)).toMatchT('مَسْؤُول')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById("s'l-1")!))).toMatchT(new Set(['سُؤَال', 'مَسْأَلَة', 'تَسْآل']))
  })
})
