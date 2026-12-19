import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('$Zy-1 (Wiktionary)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('$Zy-1')!)).toMatchT({
      '1s': ['شَظَيْتُ'],
      '2ms': ['شَظَيْتَ'],
      '2fs': ['شَظَيْتِ'],
      '3ms': ['شَظَى'],
      '3fs': ['شَظَتْ'],
      '2d': ['شَظَيْتُمَا'],
      '3md': ['شَظَيَا'],
      '3fd': ['شَظَتَا'],
      '1p': ['شَظَيْنَا'],
      '2mp': ['شَظَيْتُمْ'],
      '2fp': ['شَظَيْتُنَّ'],
      '3mp': ['شَظَوْا'],
      '3fp': ['شَظَيْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('$Zy-1')!, 'indicative')).toMatchT({
      '1s': ['أَشْظَى'],
      '2ms': ['تَشْظَى'],
      '2fs': ['تَشْظَيْنَ'],
      '3ms': ['يَشْظَى'],
      '3fs': ['تَشْظَى'],
      '2d': ['تَشْظَيَانِ'],
      '3md': ['يَشْظَيَانِ'],
      '3fd': ['تَشْظَيَانِ'],
      '1p': ['نَشْظَى'],
      '2mp': ['تَشْظَوْنَ'],
      '2fp': ['تَشْظَيْنَ'],
      '3mp': ['يَشْظَوْنَ'],
      '3fp': ['يَشْظَيْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('$Zy-1')!, 'subjunctive')).toMatchT({
      '1s': ['أَشْظَى'],
      '2ms': ['تَشْظَى'],
      '2fs': ['تَشْظَيْ'],
      '3ms': ['يَشْظَى'],
      '3fs': ['تَشْظَى'],
      '2d': ['تَشْظَيَا'],
      '3md': ['يَشْظَيَا'],
      '3fd': ['تَشْظَيَا'],
      '1p': ['نَشْظَى'],
      '2mp': ['تَشْظَوْا'],
      '2fp': ['تَشْظَيْنَ'],
      '3mp': ['يَشْظَوْا'],
      '3fp': ['يَشْظَيْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('$Zy-1')!, 'jussive')).toMatchT({
      '1s': ['أَشْظَ'],
      '2ms': ['تَشْظَ'],
      '2fs': ['تَشْظَيْ'],
      '3ms': ['يَشْظَ'],
      '3fs': ['تَشْظَ'],
      '2d': ['تَشْظَيَا'],
      '3md': ['يَشْظَيَا'],
      '3fd': ['تَشْظَيَا'],
      '1p': ['نَشْظَ'],
      '2mp': ['تَشْظَوْا'],
      '2fp': ['تَشْظَيْنَ'],
      '3mp': ['يَشْظَوْا'],
      '3fp': ['يَشْظَيْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('$Zy-1')!)).toMatchObjectT({
      '2ms': ['اِشْظَ'],
      '2fs': ['اِشْظَيْ'],
      '2d': ['اِشْظَيَا'],
      '2mp': ['اِشْظَوْا'],
      '2fp': ['اِشْظَيْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('$Zy-1')!)).toMatchT({
      '1s': ['شُظِيتُ'],
      '2ms': ['شُظِيتَ'],
      '2fs': ['شُظِيتِ'],
      '3ms': ['شُظِيَ'],
      '3fs': ['شُظِيَتْ'],
      '2d': ['شُظِيتُمَا'],
      '3md': ['شُظِيَا'],
      '3fd': ['شُظِيَتَا'],
      '1p': ['شُظِينَا'],
      '2mp': ['شُظِيتُمْ'],
      '2fp': ['شُظِيتُنَّ'],
      '3mp': ['شُظُوا'],
      '3fp': ['شُظِينَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('$Zy-1')!, 'indicative')).toMatchT({
      '1s': ['أُشْظَى'],
      '2ms': ['تُشْظَى'],
      '2fs': ['تُشْظَيْنَ'],
      '3ms': ['يُشْظَى'],
      '3fs': ['تُشْظَى'],
      '2d': ['تُشْظَيَانِ'],
      '3md': ['يُشْظَيَانِ'],
      '3fd': ['تُشْظَيَانِ'],
      '1p': ['نُشْظَى'],
      '2mp': ['تُشْظَوْنَ'],
      '2fp': ['تُشْظَيْنَ'],
      '3mp': ['يُشْظَوْنَ'],
      '3fp': ['يُشْظَيْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('$Zy-1')!, 'subjunctive')).toMatchT({
      '1s': ['أُشْظَى'],
      '2ms': ['تُشْظَى'],
      '2fs': ['تُشْظَيْ'],
      '3ms': ['يُشْظَى'],
      '3fs': ['تُشْظَى'],
      '2d': ['تُشْظَيَا'],
      '3md': ['يُشْظَيَا'],
      '3fd': ['تُشْظَيَا'],
      '1p': ['نُشْظَى'],
      '2mp': ['تُشْظَوْا'],
      '2fp': ['تُشْظَيْنَ'],
      '3mp': ['يُشْظَوْا'],
      '3fp': ['يُشْظَيْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('$Zy-1')!, 'jussive')).toMatchT({
      '1s': ['أُشْظَ'],
      '2ms': ['تُشْظَ'],
      '2fs': ['تُشْظَيْ'],
      '3ms': ['يُشْظَ'],
      '3fs': ['تُشْظَ'],
      '2d': ['تُشْظَيَا'],
      '3md': ['يُشْظَيَا'],
      '3fd': ['تُشْظَيَا'],
      '1p': ['نُشْظَ'],
      '2mp': ['تُشْظَوْا'],
      '2fp': ['تُشْظَيْنَ'],
      '3mp': ['يُشْظَوْا'],
      '3fp': ['يُشْظَيْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('$Zy-1')!)).toMatchT('شَاظٍ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('$Zy-1')!)).toMatchT('مَشْظِيّ')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('$Zy-1')!))).toMatchT(new Set(['شَظِّ', 'تَشْظِيَة']))
  })
})
