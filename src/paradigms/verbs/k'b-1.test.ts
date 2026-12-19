import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("k'b-1 (Wiktionary)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("k'b-1")!)).toMatchT({
      '1s': ['كَئِبْتُ'],
      '2ms': ['كَئِبْتَ'],
      '2fs': ['كَئِبْتِ'],
      '3ms': ['كَئِبَ'],
      '3fs': ['كَئِبَتْ'],
      '2d': ['كَئِبْتُمَا'],
      '3md': ['كَئِبَا'],
      '3fd': ['كَئِبَتَا'],
      '1p': ['كَئِبْنَا'],
      '2mp': ['كَئِبْتُمْ'],
      '2fp': ['كَئِبْتُنَّ'],
      '3mp': ['كَئِبُوا'],
      '3fp': ['كَئِبْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("k'b-1")!, 'indicative')).toMatchT({
      '1s': ['أَكْأَبُ'],
      '2ms': ['تَكْأَبُ'],
      '2fs': ['تَكْأَبِينَ'],
      '3ms': ['يَكْأَبُ'],
      '3fs': ['تَكْأَبُ'],
      '2d': ['تَكْأَبَانِ'],
      '3md': ['يَكْأَبَانِ'],
      '3fd': ['تَكْأَبَانِ'],
      '1p': ['نَكْأَبُ'],
      '2mp': ['تَكْأَبُونَ'],
      '2fp': ['تَكْأَبْنَ'],
      '3mp': ['يَكْأَبُونَ'],
      '3fp': ['يَكْأَبْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("k'b-1")!, 'subjunctive')).toMatchT({
      '1s': ['أَكْأَبَ'],
      '2ms': ['تَكْأَبَ'],
      '2fs': ['تَكْأَبِي'],
      '3ms': ['يَكْأَبَ'],
      '3fs': ['تَكْأَبَ'],
      '2d': ['تَكْأَبَا'],
      '3md': ['يَكْأَبَا'],
      '3fd': ['تَكْأَبَا'],
      '1p': ['نَكْأَبَ'],
      '2mp': ['تَكْأَبُوا'],
      '2fp': ['تَكْأَبْنَ'],
      '3mp': ['يَكْأَبُوا'],
      '3fp': ['يَكْأَبْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("k'b-1")!, 'jussive')).toMatchT({
      '1s': ['أَكْأَبْ'],
      '2ms': ['تَكْأَبْ'],
      '2fs': ['تَكْأَبِي'],
      '3ms': ['يَكْأَبْ'],
      '3fs': ['تَكْأَبْ'],
      '2d': ['تَكْأَبَا'],
      '3md': ['يَكْأَبَا'],
      '3fd': ['تَكْأَبَا'],
      '1p': ['نَكْأَبْ'],
      '2mp': ['تَكْأَبُوا'],
      '2fp': ['تَكْأَبْنَ'],
      '3mp': ['يَكْأَبُوا'],
      '3fp': ['يَكْأَبْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("k'b-1")!)).toMatchObjectT({
      '2ms': ['اِكْأَبْ'],
      '2fs': ['اِكْأَبِي'],
      '2d': ['اِكْأَبَا'],
      '2mp': ['اِكْأَبُوا'],
      '2fp': ['اِكْأَبْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("k'b-1")!)).toMatchObjectT({
      '3ms': ['كُئِبَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("k'b-1")!, 'indicative')).toMatchObjectT({
      '3ms': ['يُكْأَبُ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("k'b-1")!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُكْأَبَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("k'b-1")!, 'jussive')).toMatchObjectT({
      '3ms': ['يُكْأَبْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("k'b-1")!)).toMatchT('كَئِيب')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("k'b-1")!)).toMatchT('مَكْؤُوب')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById("k'b-1")!))).toMatchT(new Set(['كَآبَة', 'كَأْب']))
  })
})
