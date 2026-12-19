import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('gsq-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('gsq-1')!)).toMatchT({
      '1s': ['غَسَقْتُ'],
      '2ms': ['غَسَقْتَ'],
      '2fs': ['غَسَقْتِ'],
      '3ms': ['غَسَقَ'],
      '3fs': ['غَسَقَتْ'],
      '2d': ['غَسَقْتُمَا'],
      '3md': ['غَسَقَا'],
      '3fd': ['غَسَقَتَا'],
      '1p': ['غَسَقْنَا'],
      '2mp': ['غَسَقْتُمْ'],
      '2fp': ['غَسَقْتُنَّ'],
      '3mp': ['غَسَقُوا'],
      '3fp': ['غَسَقْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('gsq-1')!, 'indicative')).toMatchT({
      '1s': ['أَغْسِقُ'],
      '2ms': ['تَغْسِقُ'],
      '2fs': ['تَغْسِقِينَ'],
      '3ms': ['يَغْسِقُ'],
      '3fs': ['تَغْسِقُ'],
      '2d': ['تَغْسِقَانِ'],
      '3md': ['يَغْسِقَانِ'],
      '3fd': ['تَغْسِقَانِ'],
      '1p': ['نَغْسِقُ'],
      '2mp': ['تَغْسِقُونَ'],
      '2fp': ['تَغْسِقْنَ'],
      '3mp': ['يَغْسِقُونَ'],
      '3fp': ['يَغْسِقْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('gsq-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَغْسِقَ'],
      '2ms': ['تَغْسِقَ'],
      '2fs': ['تَغْسِقِي'],
      '3ms': ['يَغْسِقَ'],
      '3fs': ['تَغْسِقَ'],
      '2d': ['تَغْسِقَا'],
      '3md': ['يَغْسِقَا'],
      '3fd': ['تَغْسِقَا'],
      '1p': ['نَغْسِقَ'],
      '2mp': ['تَغْسِقُوا'],
      '2fp': ['تَغْسِقْنَ'],
      '3mp': ['يَغْسِقُوا'],
      '3fp': ['يَغْسِقْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('gsq-1')!, 'jussive')).toMatchT({
      '1s': ['أَغْسِقْ'],
      '2ms': ['تَغْسِقْ'],
      '2fs': ['تَغْسِقِي'],
      '3ms': ['يَغْسِقْ'],
      '3fs': ['تَغْسِقْ'],
      '2d': ['تَغْسِقَا'],
      '3md': ['يَغْسِقَا'],
      '3fd': ['تَغْسِقَا'],
      '1p': ['نَغْسِقْ'],
      '2mp': ['تَغْسِقُوا'],
      '2fp': ['تَغْسِقْنَ'],
      '3mp': ['يَغْسِقُوا'],
      '3fp': ['يَغْسِقْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('gsq-1')!)).toMatchObjectT({
      '2ms': ['اِغْسِقْ'],
      '2fs': ['اِغْسِقِي'],
      '2d': ['اِغْسِقَا'],
      '2mp': ['اِغْسِقُوا'],
      '2fp': ['اِغْسِقْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('gsq-1')!)).toMatchObjectT({
      '3ms': ['غُسِقَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('gsq-1')!, 'indicative')).toMatchObjectT({
      '3ms': ['يُغْسَقُ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('gsq-1')!, 'subjunctive')).toMatchObjectT({
      '3ms': ['يُغْسَقَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('gsq-1')!, 'jussive')).toMatchObjectT({
      '3ms': ['يُغْسَقْ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('gsq-1')!)).toMatchT('غَاسِق')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('gsq-1')!)).toMatchT('مَغْسُوق')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('gsq-1')!))).toMatchT(new Set(['غُسُوق', 'غَسْق', 'غَسَق', 'غَسَقَان']))
  })
})
