import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("'Tr-1 (Wiktionary)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("'Tr-1")!)).toMatchT({
      '1s': ['أَطَرْتُ'],
      '2ms': ['أَطَرْتَ'],
      '2fs': ['أَطَرْتِ'],
      '3ms': ['أَطَرَ'],
      '3fs': ['أَطَرَتْ'],
      '2d': ['أَطَرْتُمَا'],
      '3md': ['أَطَرَا'],
      '3fd': ['أَطَرَتَا'],
      '1p': ['أَطَرْنَا'],
      '2mp': ['أَطَرْتُمْ'],
      '2fp': ['أَطَرْتُنَّ'],
      '3mp': ['أَطَرُوا'],
      '3fp': ['أَطَرْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("'Tr-1")!, 'indicative')).toMatchT({
      '1s': ['آطِرُ'],
      '2ms': ['تَأْطِرُ'],
      '2fs': ['تَأْطِرِينَ'],
      '3ms': ['يَأْطِرُ'],
      '3fs': ['تَأْطِرُ'],
      '2d': ['تَأْطِرَانِ'],
      '3md': ['يَأْطِرَانِ'],
      '3fd': ['تَأْطِرَانِ'],
      '1p': ['نَأْطِرُ'],
      '2mp': ['تَأْطِرُونَ'],
      '2fp': ['تَأْطِرْنَ'],
      '3mp': ['يَأْطِرُونَ'],
      '3fp': ['يَأْطِرْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("'Tr-1")!, 'subjunctive')).toMatchT({
      '1s': ['آطِرَ'],
      '2ms': ['تَأْطِرَ'],
      '2fs': ['تَأْطِرِي'],
      '3ms': ['يَأْطِرَ'],
      '3fs': ['تَأْطِرَ'],
      '2d': ['تَأْطِرَا'],
      '3md': ['يَأْطِرَا'],
      '3fd': ['تَأْطِرَا'],
      '1p': ['نَأْطِرَ'],
      '2mp': ['تَأْطِرُوا'],
      '2fp': ['تَأْطِرْنَ'],
      '3mp': ['يَأْطِرُوا'],
      '3fp': ['يَأْطِرْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("'Tr-1")!, 'jussive')).toMatchT({
      '1s': ['آطِرْ'],
      '2ms': ['تَأْطِرْ'],
      '2fs': ['تَأْطِرِي'],
      '3ms': ['يَأْطِرْ'],
      '3fs': ['تَأْطِرْ'],
      '2d': ['تَأْطِرَا'],
      '3md': ['يَأْطِرَا'],
      '3fd': ['تَأْطِرَا'],
      '1p': ['نَأْطِرْ'],
      '2mp': ['تَأْطِرُوا'],
      '2fp': ['تَأْطِرْنَ'],
      '3mp': ['يَأْطِرُوا'],
      '3fp': ['يَأْطِرْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("'Tr-1")!)).toMatchObjectT({
      '2ms': ['اِئْطِرْ'],
      '2fs': ['اِئْطِرِي'],
      '2d': ['اِئْطِرَا'],
      '2mp': ['اِئْطِرُوا'],
      '2fp': ['اِئْطِرْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("'Tr-1")!)).toMatchT({
      '1s': ['أُطِرْتُ'],
      '2ms': ['أُطِرْتَ'],
      '2fs': ['أُطِرْتِ'],
      '3ms': ['أُطِرَ'],
      '3fs': ['أُطِرَتْ'],
      '2d': ['أُطِرْتُمَا'],
      '3md': ['أُطِرَا'],
      '3fd': ['أُطِرَتَا'],
      '1p': ['أُطِرْنَا'],
      '2mp': ['أُطِرْتُمْ'],
      '2fp': ['أُطِرْتُنَّ'],
      '3mp': ['أُطِرُوا'],
      '3fp': ['أُطِرْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("'Tr-1")!, 'indicative')).toMatchT({
      '1s': ['أُوطَرُ'],
      '2ms': ['تُؤْطَرُ'],
      '2fs': ['تُؤْطَرِينَ'],
      '3ms': ['يُؤْطَرُ'],
      '3fs': ['تُؤْطَرُ'],
      '2d': ['تُؤْطَرَانِ'],
      '3md': ['يُؤْطَرَانِ'],
      '3fd': ['تُؤْطَرَانِ'],
      '1p': ['نُؤْطَرُ'],
      '2mp': ['تُؤْطَرُونَ'],
      '2fp': ['تُؤْطَرْنَ'],
      '3mp': ['يُؤْطَرُونَ'],
      '3fp': ['يُؤْطَرْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("'Tr-1")!, 'subjunctive')).toMatchT({
      '1s': ['أُوطَرَ'],
      '2ms': ['تُؤْطَرَ'],
      '2fs': ['تُؤْطَرِي'],
      '3ms': ['يُؤْطَرَ'],
      '3fs': ['تُؤْطَرَ'],
      '2d': ['تُؤْطَرَا'],
      '3md': ['يُؤْطَرَا'],
      '3fd': ['تُؤْطَرَا'],
      '1p': ['نُؤْطَرَ'],
      '2mp': ['تُؤْطَرُوا'],
      '2fp': ['تُؤْطَرْنَ'],
      '3mp': ['يُؤْطَرُوا'],
      '3fp': ['يُؤْطَرْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("'Tr-1")!, 'jussive')).toMatchT({
      '1s': ['أُوطَرْ'],
      '2ms': ['تُؤْطَرْ'],
      '2fs': ['تُؤْطَرِي'],
      '3ms': ['يُؤْطَرْ'],
      '3fs': ['تُؤْطَرْ'],
      '2d': ['تُؤْطَرَا'],
      '3md': ['يُؤْطَرَا'],
      '3fd': ['تُؤْطَرَا'],
      '1p': ['نُؤْطَرْ'],
      '2mp': ['تُؤْطَرُوا'],
      '2fp': ['تُؤْطَرْنَ'],
      '3mp': ['يُؤْطَرُوا'],
      '3fp': ['يُؤْطَرْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("'Tr-1")!)).toMatchT('آطِر')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("'Tr-1")!)).toMatchT('مَأْطُور')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById("'Tr-1")!))).toMatchT(new Set(['أَطْر']))
  })
})
