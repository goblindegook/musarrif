import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("'zz-1 (Reverso)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("'zz-1")!)).toMatchT({
      '1s': ['أَزَزْتُ'],
      '2ms': ['أَزَزْتَ'],
      '2fs': ['أَزَزْتِ'],
      '3ms': ['أَزَّ'],
      '3fs': ['أَزَّتْ'],
      '2d': ['أَزَزْتُمَا'],
      '3md': ['أَزَّا'],
      '3fd': ['أَزَّتَا'],
      '1p': ['أَزَزْنَا'],
      '2mp': ['أَزَزْتُمْ'],
      '2fp': ['أَزَزْتُنَّ'],
      '3mp': ['أَزُّوا'],
      '3fp': ['أَزَزْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("'zz-1")!, 'indicative')).toMatchT({
      '1s': ['أَؤُزُّ'],
      '2ms': ['تَؤُزُّ'],
      '2fs': ['تَؤُزِّينَ'],
      '3ms': ['يَؤُزُّ'],
      '3fs': ['تَؤُزُّ'],
      '2d': ['تَؤُزَّانِ'],
      '3md': ['يَؤُزَّانِ'],
      '3fd': ['تَؤُزَّانِ'],
      '1p': ['نَؤُزُّ'],
      '2mp': ['تَؤُزُّونَ'],
      '2fp': ['تَأْزُزْنَ'],
      '3mp': ['يَؤُزُّونَ'],
      '3fp': ['يَأْزُزْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("'zz-1")!, 'subjunctive')).toMatchT({
      '1s': ['أَؤُزَّ'],
      '2ms': ['تَؤُزَّ'],
      '2fs': ['تَؤُزِّي'],
      '3ms': ['يَؤُزَّ'],
      '3fs': ['تَؤُزَّ'],
      '2d': ['تَؤُزَّا'],
      '3md': ['يَؤُزَّا'],
      '3fd': ['تَؤُزَّا'],
      '1p': ['نَؤُزَّ'],
      '2mp': ['تَؤُزُّوا'],
      '2fp': ['تَأْزُزْنَ'],
      '3mp': ['يَؤُزُّوا'],
      '3fp': ['يَأْزُزْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("'zz-1")!, 'jussive')).toMatchT({
      '1s': ['أَؤُزَّ', 'أَؤُزِّ', 'آزُزْ'],
      '2ms': ['تَؤُزَّ', 'تَؤُزِّ', 'تَأْزُزْ'],
      '2fs': ['تَؤُزِّي'],
      '3ms': ['يَؤُزَّ', 'يَؤُزِّ', 'يَأْزُزْ'],
      '3fs': ['تَؤُزَّ', 'تَؤُزِّ', 'تَأْزُزْ'],
      '2d': ['تَؤُزَّا'],
      '3md': ['يَؤُزَّا'],
      '3fd': ['تَؤُزَّا'],
      '1p': ['نَؤُزَّ', 'نَؤُزِّ', 'نَأْزُزْ'],
      '2mp': ['تَؤُزُّوا'],
      '2fp': ['تَأْزُزْنَ'],
      '3mp': ['يَؤُزُّوا'],
      '3fp': ['يَأْزُزْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("'zz-1")!)).toMatchObjectT({
      '2ms': ['أُزَّ', 'أُزِّ', 'اُؤْزُزْ'],
      '2fs': ['أُزِّي'],
      '2d': ['أُزَّا'],
      '2mp': ['أُزُّوا'],
      '2fp': ['اُؤْزُزْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("'zz-1")!)).toMatchT({
      '1s': ['أُزِزْتُ'],
      '2ms': ['أُزِزْتَ'],
      '2fs': ['أُزِزْتِ'],
      '3ms': ['أُزَّ'],
      '3fs': ['أُزَّتْ'],
      '2d': ['أُزِزْتُمَا'],
      '3md': ['أُزَّا'],
      '3fd': ['أُزَّتَا'],
      '1p': ['أُزِزْنَا'],
      '2mp': ['أُزِزْتُمْ'],
      '2fp': ['أُزِزْتُنَّ'],
      '3mp': ['أُزُّوا'],
      '3fp': ['أُزِزْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("'zz-1")!, 'indicative')).toMatchT({
      '1s': ['أُؤَزُّ'],
      '2ms': ['تُؤَزُّ'],
      '2fs': ['تُؤَزِّينَ'],
      '3ms': ['يُؤَزُّ'],
      '3fs': ['تُؤَزُّ'],
      '2d': ['تُؤَزَّانِ'],
      '3md': ['يُؤَزَّانِ'],
      '3fd': ['تُؤَزَّانِ'],
      '1p': ['نُؤَزُّ'],
      '2mp': ['تُؤَزُّونَ'],
      '2fp': ['تُؤْزَزْنَ'],
      '3mp': ['يُؤَزُّونَ'],
      '3fp': ['يُؤْزَزْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("'zz-1")!, 'subjunctive')).toMatchT({
      '1s': ['أُؤَزَّ'],
      '2ms': ['تُؤَزَّ'],
      '2fs': ['تُؤَزِّي'],
      '3ms': ['يُؤَزَّ'],
      '3fs': ['تُؤَزَّ'],
      '2d': ['تُؤَزَّا'],
      '3md': ['يُؤَزَّا'],
      '3fd': ['تُؤَزَّا'],
      '1p': ['نُؤَزَّ'],
      '2mp': ['تُؤَزُّوا'],
      '2fp': ['تُؤْزَزْنَ'],
      '3mp': ['يُؤَزُّوا'],
      '3fp': ['يُؤْزَزْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("'zz-1")!, 'jussive')).toMatchT({
      '1s': ['أُؤَزَّ', 'أُؤَزِّ', 'أُوزَزْ'],
      '2ms': ['تُؤَزَّ', 'تُؤَزِّ', 'تُؤْزَزْ'],
      '2fs': ['تُؤَزِّي'],
      '3ms': ['يُؤَزَّ', 'يُؤَزِّ', 'يُؤْزَزْ'],
      '3fs': ['تُؤَزَّ', 'تُؤَزِّ', 'تُؤْزَزْ'],
      '2d': ['تُؤَزَّا'],
      '3md': ['يُؤَزَّا'],
      '3fd': ['تُؤَزَّا'],
      '1p': ['نُؤَزَّ', 'نُؤَزِّ', 'نُؤْزَزْ'],
      '2mp': ['تُؤَزُّوا'],
      '2fp': ['تُؤْزَزْنَ'],
      '3mp': ['يُؤَزُّوا'],
      '3fp': ['يُؤْزَزْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("'zz-1")!)).toMatchT('آزّ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("'zz-1")!)).toMatchT('مَأْزُوز')
  })
})
