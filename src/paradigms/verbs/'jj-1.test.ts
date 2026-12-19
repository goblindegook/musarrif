import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("'jj-1 (ElixirFM)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("'jj-1")!)).toMatchT(
      {
        '1s': ['أَجَجتُ'],
        '2ms': ['أَجَجتَ'],
        '2fs': ['أَجَجتِ'],
        '3ms': ['أَجَّ'],
        '3fs': ['أَجَّت'],
        '2d': ['أَجَجتُمَا'],
        '3md': ['أَجَّا'],
        '3fd': ['أَجَّتَا'],
        '1p': ['أَجَجنَا'],
        '2mp': ['أَجَجتُم'],
        '2fp': ['أَجَجتُنَّ'],
        '3mp': ['أَجُّوا'],
        '3fp': ['أَجَجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("'jj-1")!, 'indicative')).toMatchT(
      {
        '1s': ['أَئِجُّ'],
        '2ms': ['تَئِجُّ'],
        '2fs': ['تَئِجِّينَ'],
        '3ms': ['يَئِجُّ'],
        '3fs': ['تَئِجُّ'],
        '2d': ['تَئِجَّانِ'],
        '3md': ['يَئِجَّانِ'],
        '3fd': ['تَئِجَّانِ'],
        '1p': ['نَئِجُّ'],
        '2mp': ['تَئِجُّونَ'],
        '2fp': ['تَأجِجنَ'],
        '3mp': ['يَئِجُّونَ'],
        '3fp': ['يَأجِجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("'jj-1")!, 'subjunctive')).toMatchT(
      {
        '1s': ['أَئِجَّ'],
        '2ms': ['تَئِجَّ'],
        '2fs': ['تَئِجِّي'],
        '3ms': ['يَئِجَّ'],
        '3fs': ['تَئِجَّ'],
        '2d': ['تَئِجَّا'],
        '3md': ['يَئِجَّا'],
        '3fd': ['تَئِجَّا'],
        '1p': ['نَئِجَّ'],
        '2mp': ['تَئِجُّوا'],
        '2fp': ['تَأجِجنَ'],
        '3mp': ['يَئِجُّوا'],
        '3fp': ['يَأجِجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("'jj-1")!, 'jussive')).toMatchT(
      {
        '1s': ['آجِج', 'أَئِجَّ', 'أَئِجِّ'],
        '2ms': ['تَأجِج', 'تَئِجَّ', 'تَئِجِّ'],
        '2fs': ['تَئِجِّي'],
        '3ms': ['يَأجِج', 'يَئِجَّ', 'يَئِجِّ'],
        '3fs': ['تَأجِج', 'تَئِجَّ', 'تَئِجِّ'],
        '2d': ['تَئِجَّا'],
        '3md': ['يَئِجَّا'],
        '3fd': ['تَئِجَّا'],
        '1p': ['نَأجِج', 'نَئِجَّ', 'نَئِجِّ'],
        '2mp': ['تَئِجُّوا'],
        '2fp': ['تَأجِجنَ'],
        '3mp': ['يَئِجُّوا'],
        '3fp': ['يَأجِجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("'jj-1")!)).toMatchObjectT(
      {
        '2ms': ['اِئجِج', 'إِجَّ', 'إِجِّ'],
        '2fs': ['إِجِّي'],
        '2d': ['إِجَّا'],
        '2mp': ['إِجُّوا'],
        '2fp': ['اِئجِجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("'jj-1")!)).toMatchT(
      {
        '1s': ['أُجِجتُ'],
        '2ms': ['أُجِجتَ'],
        '2fs': ['أُجِجتِ'],
        '3ms': ['أُجَّ'],
        '3fs': ['أُجَّت'],
        '2d': ['أُجِجتُمَا'],
        '3md': ['أُجَّا'],
        '3fd': ['أُجَّتَا'],
        '1p': ['أُجِجنَا'],
        '2mp': ['أُجِجتُم'],
        '2fp': ['أُجِجتُنَّ'],
        '3mp': ['أُجُّوا'],
        '3fp': ['أُجِجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("'jj-1")!, 'indicative')).toMatchT(
      {
        '1s': ['أُؤَجُّ'],
        '2ms': ['تُؤَجُّ'],
        '2fs': ['تُؤَجِّينَ'],
        '3ms': ['يُؤَجُّ'],
        '3fs': ['تُؤَجُّ'],
        '2d': ['تُؤَجَّانِ'],
        '3md': ['يُؤَجَّانِ'],
        '3fd': ['تُؤَجَّانِ'],
        '1p': ['نُؤَجُّ'],
        '2mp': ['تُؤَجُّونَ'],
        '2fp': ['تُؤجَجنَ'],
        '3mp': ['يُؤَجُّونَ'],
        '3fp': ['يُؤجَجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("'jj-1")!, 'subjunctive')).toMatchT(
      {
        '1s': ['أُؤَجَّ'],
        '2ms': ['تُؤَجَّ'],
        '2fs': ['تُؤَجِّي'],
        '3ms': ['يُؤَجَّ'],
        '3fs': ['تُؤَجَّ'],
        '2d': ['تُؤَجَّا'],
        '3md': ['يُؤَجَّا'],
        '3fd': ['تُؤَجَّا'],
        '1p': ['نُؤَجَّ'],
        '2mp': ['تُؤَجُّوا'],
        '2fp': ['تُؤجَجنَ'],
        '3mp': ['يُؤَجُّوا'],
        '3fp': ['يُؤجَجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("'jj-1")!, 'jussive')).toMatchT(
      {
        '1s': ['أُوجَج', 'أُؤَجَّ', 'أُؤَجِّ'],
        '2ms': ['تُؤجَج', 'تُؤَجَّ', 'تُؤَجِّ'],
        '2fs': ['تُؤَجِّي'],
        '3ms': ['يُؤجَج', 'يُؤَجَّ', 'يُؤَجِّ'],
        '3fs': ['تُؤجَج', 'تُؤَجَّ', 'تُؤَجِّ'],
        '2d': ['تُؤَجَّا'],
        '3md': ['يُؤَجَّا'],
        '3fd': ['تُؤَجَّا'],
        '1p': ['نُؤجَج', 'نُؤَجَّ', 'نُؤَجِّ'],
        '2mp': ['تُؤَجُّوا'],
        '2fp': ['تُؤجَجنَ'],
        '3mp': ['يُؤَجُّوا'],
        '3fp': ['يُؤجَجنَ'],
      },
      { ignoreSukuns: true },
    )
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("'jj-1")!)).toMatchT('آجّ', { ignoreSukuns: true })
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("'jj-1")!)).toMatchT('مَأجُوج', { ignoreSukuns: true })
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById("'jj-1")!))).toMatchT(new Set(['أَجّ']))
  })
})
