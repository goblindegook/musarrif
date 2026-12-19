import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('jwl-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('jwl-1')!)).toMatchT({
      '1s': ['جُلْتُ'],
      '2ms': ['جُلْتَ'],
      '2fs': ['جُلْتِ'],
      '3ms': ['جَالَ'],
      '3fs': ['جَالَتْ'],
      '2d': ['جُلْتُمَا'],
      '3md': ['جَالَا'],
      '3fd': ['جَالَتَا'],
      '1p': ['جُلْنَا'],
      '2mp': ['جُلْتُمْ'],
      '2fp': ['جُلْتُنَّ'],
      '3mp': ['جَالُوا'],
      '3fp': ['جُلْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('jwl-1')!, 'indicative')).toMatchT({
      '1s': ['أَجُولُ'],
      '2ms': ['تَجُولُ'],
      '2fs': ['تَجُولِينَ'],
      '3ms': ['يَجُولُ'],
      '3fs': ['تَجُولُ'],
      '2d': ['تَجُولَانِ'],
      '3md': ['يَجُولَانِ'],
      '3fd': ['تَجُولَانِ'],
      '1p': ['نَجُولُ'],
      '2mp': ['تَجُولُونَ'],
      '2fp': ['تَجُلْنَ'],
      '3mp': ['يَجُولُونَ'],
      '3fp': ['يَجُلْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('jwl-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَجُولَ'],
      '2ms': ['تَجُولَ'],
      '2fs': ['تَجُولِي'],
      '3ms': ['يَجُولَ'],
      '3fs': ['تَجُولَ'],
      '2d': ['تَجُولَا'],
      '3md': ['يَجُولَا'],
      '3fd': ['تَجُولَا'],
      '1p': ['نَجُولَ'],
      '2mp': ['تَجُولُوا'],
      '2fp': ['تَجُلْنَ'],
      '3mp': ['يَجُولُوا'],
      '3fp': ['يَجُلْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('jwl-1')!, 'jussive')).toMatchT({
      '1s': ['أَجُلْ'],
      '2ms': ['تَجُلْ'],
      '2fs': ['تَجُولِي'],
      '3ms': ['يَجُلْ'],
      '3fs': ['تَجُلْ'],
      '2d': ['تَجُولَا'],
      '3md': ['يَجُولَا'],
      '3fd': ['تَجُولَا'],
      '1p': ['نَجُلْ'],
      '2mp': ['تَجُولُوا'],
      '2fp': ['تَجُلْنَ'],
      '3mp': ['يَجُولُوا'],
      '3fp': ['يَجُلْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('jwl-1')!)).toMatchObjectT({
      '2ms': ['جُلْ'],
      '2fs': ['جُولِي'],
      '2d': ['جُولَا'],
      '2mp': ['جُولُوا'],
      '2fp': ['جُلْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('jwl-1')!)).toMatchObjectT({
      '3ms': ['جِيلَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('jwl-1')!, 'indicative')).toMatchObjectT({
      '3ms': ['يُجَالُ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('jwl-1')!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُجَالَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('jwl-1')!, 'jussive')).toMatchObjectT({
      '3ms': ['يُجَلْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('jwl-1')!)).toMatchT('جَائِل')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('jwl-1')!)).toMatchT('مَجُول')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('jwl-1')!))).toMatchT(new Set(['جَوْل', 'جَوْلَة', 'جَوَلَان']))
  })
})
