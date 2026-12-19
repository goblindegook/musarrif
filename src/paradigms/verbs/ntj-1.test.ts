import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('ntj-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('ntj-1')!)).toMatchT({
      '1s': ['نَتَجْتُ'],
      '2ms': ['نَتَجْتَ'],
      '2fs': ['نَتَجْتِ'],
      '3ms': ['نَتَجَ'],
      '3fs': ['نَتَجَتْ'],
      '2d': ['نَتَجْتُمَا'],
      '3md': ['نَتَجَا'],
      '3fd': ['نَتَجَتَا'],
      '1p': ['نَتَجْنَا'],
      '2mp': ['نَتَجْتُمْ'],
      '2fp': ['نَتَجْتُنَّ'],
      '3mp': ['نَتَجُوا'],
      '3fp': ['نَتَجْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('ntj-1')!, 'indicative')).toMatchT({
      '1s': ['أَنْتِجُ'],
      '2ms': ['تَنْتِجُ'],
      '2fs': ['تَنْتِجِينَ'],
      '3ms': ['يَنْتِجُ'],
      '3fs': ['تَنْتِجُ'],
      '2d': ['تَنْتِجَانِ'],
      '3md': ['يَنْتِجَانِ'],
      '3fd': ['تَنْتِجَانِ'],
      '1p': ['نَنْتِجُ'],
      '2mp': ['تَنْتِجُونَ'],
      '2fp': ['تَنْتِجْنَ'],
      '3mp': ['يَنْتِجُونَ'],
      '3fp': ['يَنْتِجْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('ntj-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَنْتِجَ'],
      '2ms': ['تَنْتِجَ'],
      '2fs': ['تَنْتِجِي'],
      '3ms': ['يَنْتِجَ'],
      '3fs': ['تَنْتِجَ'],
      '2d': ['تَنْتِجَا'],
      '3md': ['يَنْتِجَا'],
      '3fd': ['تَنْتِجَا'],
      '1p': ['نَنْتِجَ'],
      '2mp': ['تَنْتِجُوا'],
      '2fp': ['تَنْتِجْنَ'],
      '3mp': ['يَنْتِجُوا'],
      '3fp': ['يَنْتِجْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('ntj-1')!, 'jussive')).toMatchT({
      '1s': ['أَنْتِجْ'],
      '2ms': ['تَنْتِجْ'],
      '2fs': ['تَنْتِجِي'],
      '3ms': ['يَنْتِجْ'],
      '3fs': ['تَنْتِجْ'],
      '2d': ['تَنْتِجَا'],
      '3md': ['يَنْتِجَا'],
      '3fd': ['تَنْتِجَا'],
      '1p': ['نَنْتِجْ'],
      '2mp': ['تَنْتِجُوا'],
      '2fp': ['تَنْتِجْنَ'],
      '3mp': ['يَنْتِجُوا'],
      '3fp': ['يَنْتِجْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('ntj-1')!)).toMatchObjectT({
      '2ms': ['اِنْتِجْ'],
      '2fs': ['اِنْتِجِي'],
      '2d': ['اِنْتِجَا'],
      '2mp': ['اِنْتِجُوا'],
      '2fp': ['اِنْتِجْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('ntj-1')!)).toMatchT({
      '1s': ['نُتِجْتُ'],
      '2ms': ['نُتِجْتَ'],
      '2fs': ['نُتِجْتِ'],
      '3ms': ['نُتِجَ'],
      '3fs': ['نُتِجَتْ'],
      '2d': ['نُتِجْتُمَا'],
      '3md': ['نُتِجَا'],
      '3fd': ['نُتِجَتَا'],
      '1p': ['نُتِجْنَا'],
      '2mp': ['نُتِجْتُمْ'],
      '2fp': ['نُتِجْتُنَّ'],
      '3mp': ['نُتِجُوا'],
      '3fp': ['نُتِجْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('ntj-1')!, 'indicative')).toMatchT({
      '1s': ['أُنْتَجُ'],
      '2ms': ['تُنْتَجُ'],
      '2fs': ['تُنْتَجِينَ'],
      '3ms': ['يُنْتَجُ'],
      '3fs': ['تُنْتَجُ'],
      '2d': ['تُنْتَجَانِ'],
      '3md': ['يُنْتَجَانِ'],
      '3fd': ['تُنْتَجَانِ'],
      '1p': ['نُنْتَجُ'],
      '2mp': ['تُنْتَجُونَ'],
      '2fp': ['تُنْتَجْنَ'],
      '3mp': ['يُنْتَجُونَ'],
      '3fp': ['يُنْتَجْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('ntj-1')!, 'subjunctive')).toMatchT({
      '1s': ['أُنْتَجَ'],
      '2ms': ['تُنْتَجَ'],
      '2fs': ['تُنْتَجِي'],
      '3ms': ['يُنْتَجَ'],
      '3fs': ['تُنْتَجَ'],
      '2d': ['تُنْتَجَا'],
      '3md': ['يُنْتَجَا'],
      '3fd': ['تُنْتَجَا'],
      '1p': ['نُنْتَجَ'],
      '2mp': ['تُنْتَجُوا'],
      '2fp': ['تُنْتَجْنَ'],
      '3mp': ['يُنْتَجُوا'],
      '3fp': ['يُنْتَجْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('ntj-1')!, 'jussive')).toMatchT({
      '1s': ['أُنْتَجْ'],
      '2ms': ['تُنْتَجْ'],
      '2fs': ['تُنْتَجِي'],
      '3ms': ['يُنْتَجْ'],
      '3fs': ['تُنْتَجْ'],
      '2d': ['تُنْتَجَا'],
      '3md': ['يُنْتَجَا'],
      '3fd': ['تُنْتَجَا'],
      '1p': ['نُنْتَجْ'],
      '2mp': ['تُنْتَجُوا'],
      '2fp': ['تُنْتَجْنَ'],
      '3mp': ['يُنْتَجُوا'],
      '3fp': ['يُنْتَجْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('ntj-1')!)).toMatchT('نَاتِج')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('ntj-1')!)).toMatchT('مَنْتُوج')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('ntj-1')!))).toMatchT(new Set(['نَتْج', 'نَتَاج']))
  })
})
