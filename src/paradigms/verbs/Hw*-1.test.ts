import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('Hw*-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('Hw*-1')!)).toMatchT({
      '1s': ['حُذْتُ'],
      '2ms': ['حُذْتَ'],
      '2fs': ['حُذْتِ'],
      '3ms': ['حَاذَ'],
      '3fs': ['حَاذَتْ'],
      '2d': ['حُذْتُمَا'],
      '3md': ['حَاذَا'],
      '3fd': ['حَاذَتَا'],
      '1p': ['حُذْنَا'],
      '2mp': ['حُذْتُمْ'],
      '2fp': ['حُذْتُنَّ'],
      '3mp': ['حَاذُوا'],
      '3fp': ['حُذْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('Hw*-1')!, 'indicative')).toMatchT({
      '1s': ['أَحُوذُ'],
      '2ms': ['تَحُوذُ'],
      '2fs': ['تَحُوذِينَ'],
      '3ms': ['يَحُوذُ'],
      '3fs': ['تَحُوذُ'],
      '2d': ['تَحُوذَانِ'],
      '3md': ['يَحُوذَانِ'],
      '3fd': ['تَحُوذَانِ'],
      '1p': ['نَحُوذُ'],
      '2mp': ['تَحُوذُونَ'],
      '2fp': ['تَحُذْنَ'],
      '3mp': ['يَحُوذُونَ'],
      '3fp': ['يَحُذْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('Hw*-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَحُوذَ'],
      '2ms': ['تَحُوذَ'],
      '2fs': ['تَحُوذِي'],
      '3ms': ['يَحُوذَ'],
      '3fs': ['تَحُوذَ'],
      '2d': ['تَحُوذَا'],
      '3md': ['يَحُوذَا'],
      '3fd': ['تَحُوذَا'],
      '1p': ['نَحُوذَ'],
      '2mp': ['تَحُوذُوا'],
      '2fp': ['تَحُذْنَ'],
      '3mp': ['يَحُوذُوا'],
      '3fp': ['يَحُذْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('Hw*-1')!, 'jussive')).toMatchT({
      '1s': ['أَحُذْ'],
      '2ms': ['تَحُذْ'],
      '2fs': ['تَحُوذِي'],
      '3ms': ['يَحُذْ'],
      '3fs': ['تَحُذْ'],
      '2d': ['تَحُوذَا'],
      '3md': ['يَحُوذَا'],
      '3fd': ['تَحُوذَا'],
      '1p': ['نَحُذْ'],
      '2mp': ['تَحُوذُوا'],
      '2fp': ['تَحُذْنَ'],
      '3mp': ['يَحُوذُوا'],
      '3fp': ['يَحُذْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('Hw*-1')!)).toMatchObjectT({
      '2ms': ['حُذْ'],
      '2fs': ['حُوذِي'],
      '2d': ['حُوذَا'],
      '2mp': ['حُوذُوا'],
      '2fp': ['حُذْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('Hw*-1')!)).toMatchT({
      '1s': ['حِذْتُ'],
      '2ms': ['حِذْتَ'],
      '2fs': ['حِذْتِ'],
      '3ms': ['حِيذَ'],
      '3fs': ['حِيذَتْ'],
      '2d': ['حِذْتُمَا'],
      '3md': ['حِيذَا'],
      '3fd': ['حِيذَتَا'],
      '1p': ['حِذْنَا'],
      '2mp': ['حِذْتُمْ'],
      '2fp': ['حِذْتُنَّ'],
      '3mp': ['حِيذُوا'],
      '3fp': ['حِذْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('Hw*-1')!, 'indicative')).toMatchT({
      '1s': ['أُحَاذُ'],
      '2ms': ['تُحَاذُ'],
      '2fs': ['تُحَاذِينَ'],
      '3ms': ['يُحَاذُ'],
      '3fs': ['تُحَاذُ'],
      '2d': ['تُحَاذَانِ'],
      '3md': ['يُحَاذَانِ'],
      '3fd': ['تُحَاذَانِ'],
      '1p': ['نُحَاذُ'],
      '2mp': ['تُحَاذُونَ'],
      '2fp': ['تُحَذْنَ'],
      '3mp': ['يُحَاذُونَ'],
      '3fp': ['يُحَذْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Hw*-1')!, 'subjunctive')).toMatchT({
      '1s': ['أُحَاذَ'],
      '2ms': ['تُحَاذَ'],
      '2fs': ['تُحَاذِي'],
      '3ms': ['يُحَاذَ'],
      '3fs': ['تُحَاذَ'],
      '2d': ['تُحَاذَا'],
      '3md': ['يُحَاذَا'],
      '3fd': ['تُحَاذَا'],
      '1p': ['نُحَاذَ'],
      '2mp': ['تُحَاذُوا'],
      '2fp': ['تُحَذْنَ'],
      '3mp': ['يُحَاذُوا'],
      '3fp': ['يُحَذْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('Hw*-1')!, 'jussive')).toMatchT({
      '1s': ['أُحَذْ'],
      '2ms': ['تُحَذْ'],
      '2fs': ['تُحَاذِي'],
      '3ms': ['يُحَذْ'],
      '3fs': ['تُحَذْ'],
      '2d': ['تُحَاذَا'],
      '3md': ['يُحَاذَا'],
      '3fd': ['تُحَاذَا'],
      '1p': ['نُحَذْ'],
      '2mp': ['تُحَاذُوا'],
      '2fp': ['تُحَذْنَ'],
      '3mp': ['يُحَاذُوا'],
      '3fp': ['يُحَذْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('Hw*-1')!)).toMatchT('حَائِذ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('Hw*-1')!)).toMatchT('مَحُوذ')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('Hw*-1')!))).toMatchT(new Set(['حَوْذ']))
  })
})
