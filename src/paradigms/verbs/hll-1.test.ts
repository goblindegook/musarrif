import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe('hll-1 (ElixirFM)', () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById('hll-1')!)).toMatchT(
      {
        '1s': ['هَلَلتُ'],
        '2ms': ['هَلَلتَ'],
        '2fs': ['هَلَلتِ'],
        '3ms': ['هَلَّ'],
        '3fs': ['هَلَّت'],
        '2d': ['هَلَلتُمَا'],
        '3md': ['هَلَّا'],
        '3fd': ['هَلَّتَا'],
        '1p': ['هَلَلنَا'],
        '2mp': ['هَلَلتُم'],
        '2fp': ['هَلَلتُنَّ'],
        '3mp': ['هَلُّوا'],
        '3fp': ['هَلَلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById('hll-1')!, 'indicative')).toMatchT(
      {
        '1s': ['أَهِلُّ'],
        '2ms': ['تَهِلُّ'],
        '2fs': ['تَهِلِّينَ'],
        '3ms': ['يَهِلُّ'],
        '3fs': ['تَهِلُّ'],
        '2d': ['تَهِلَّانِ'],
        '3md': ['يَهِلَّانِ'],
        '3fd': ['تَهِلَّانِ'],
        '1p': ['نَهِلُّ'],
        '2mp': ['تَهِلُّونَ'],
        '2fp': ['تَهلِلنَ'],
        '3mp': ['يَهِلُّونَ'],
        '3fp': ['يَهلِلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById('hll-1')!, 'subjunctive')).toMatchT(
      {
        '1s': ['أَهِلَّ'],
        '2ms': ['تَهِلَّ'],
        '2fs': ['تَهِلِّي'],
        '3ms': ['يَهِلَّ'],
        '3fs': ['تَهِلَّ'],
        '2d': ['تَهِلَّا'],
        '3md': ['يَهِلَّا'],
        '3fd': ['تَهِلَّا'],
        '1p': ['نَهِلَّ'],
        '2mp': ['تَهِلُّوا'],
        '2fp': ['تَهلِلنَ'],
        '3mp': ['يَهِلُّوا'],
        '3fp': ['يَهلِلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById('hll-1')!, 'jussive')).toMatchT(
      {
        '1s': ['أَهلِل', 'أَهِلَّ', 'أَهِلِّ'],
        '2ms': ['تَهلِل', 'تَهِلَّ', 'تَهِلِّ'],
        '2fs': ['تَهِلِّي'],
        '3ms': ['يَهلِل', 'يَهِلَّ', 'يَهِلِّ'],
        '3fs': ['تَهلِل', 'تَهِلَّ', 'تَهِلِّ'],
        '2d': ['تَهِلَّا'],
        '3md': ['يَهِلَّا'],
        '3fd': ['تَهِلَّا'],
        '1p': ['نَهلِل', 'نَهِلَّ', 'نَهِلِّ'],
        '2mp': ['تَهِلُّوا'],
        '2fp': ['تَهلِلنَ'],
        '3mp': ['يَهِلُّوا'],
        '3fp': ['يَهلِلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById('hll-1')!)).toMatchObjectT(
      {
        '2ms': ['اِهلِل', 'هِلَّ', 'هِلِّ'],
        '2fs': ['هِلِّي'],
        '2d': ['هِلَّا'],
        '2mp': ['هِلُّوا'],
        '2fp': ['اِهلِلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById('hll-1')!)).toMatchT(
      {
        '1s': ['هُلِلتُ'],
        '2ms': ['هُلِلتَ'],
        '2fs': ['هُلِلتِ'],
        '3ms': ['هُلَّ'],
        '3fs': ['هُلَّت'],
        '2d': ['هُلِلتُمَا'],
        '3md': ['هُلَّا'],
        '3fd': ['هُلَّتَا'],
        '1p': ['هُلِلنَا'],
        '2mp': ['هُلِلتُم'],
        '2fp': ['هُلِلتُنَّ'],
        '3mp': ['هُلُّوا'],
        '3fp': ['هُلِلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById('hll-1')!, 'indicative')).toMatchT(
      {
        '1s': ['أُهَلُّ'],
        '2ms': ['تُهَلُّ'],
        '2fs': ['تُهَلِّينَ'],
        '3ms': ['يُهَلُّ'],
        '3fs': ['تُهَلُّ'],
        '2d': ['تُهَلَّانِ'],
        '3md': ['يُهَلَّانِ'],
        '3fd': ['تُهَلَّانِ'],
        '1p': ['نُهَلُّ'],
        '2mp': ['تُهَلُّونَ'],
        '2fp': ['تُهلَلنَ'],
        '3mp': ['يُهَلُّونَ'],
        '3fp': ['يُهلَلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById('hll-1')!, 'subjunctive')).toMatchT(
      {
        '1s': ['أُهَلَّ'],
        '2ms': ['تُهَلَّ'],
        '2fs': ['تُهَلِّي'],
        '3ms': ['يُهَلَّ'],
        '3fs': ['تُهَلَّ'],
        '2d': ['تُهَلَّا'],
        '3md': ['يُهَلَّا'],
        '3fd': ['تُهَلَّا'],
        '1p': ['نُهَلَّ'],
        '2mp': ['تُهَلُّوا'],
        '2fp': ['تُهلَلنَ'],
        '3mp': ['يُهَلُّوا'],
        '3fp': ['يُهلَلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById('hll-1')!, 'jussive')).toMatchT(
      {
        '1s': ['أُهلَل', 'أُهَلَّ', 'أُهَلِّ'],
        '2ms': ['تُهلَل', 'تُهَلَّ', 'تُهَلِّ'],
        '2fs': ['تُهَلِّي'],
        '3ms': ['يُهلَل', 'يُهَلَّ', 'يُهَلِّ'],
        '3fs': ['تُهلَل', 'تُهَلَّ', 'تُهَلِّ'],
        '2d': ['تُهَلَّا'],
        '3md': ['يُهَلَّا'],
        '3fd': ['تُهَلَّا'],
        '1p': ['نُهلَل', 'نُهَلَّ', 'نُهَلِّ'],
        '2mp': ['تُهَلُّوا'],
        '2fp': ['تُهلَلنَ'],
        '3mp': ['يُهَلُّوا'],
        '3fp': ['يُهلَلنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById('hll-1')!)).toMatchT('هَالّ', { ignoreSukuns: true })
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById('hll-1')!)).toMatchT('مَهلُول', { ignoreSukuns: true })
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById('hll-1')!))).toMatchT(new Set(['هَلّ']))
  })
})
