import { describe, expect, test } from 'vitest'
import { conjugateImperative } from '../active/imperative'
import { conjugatePast } from '../active/past'
import { conjugatePresentMood } from '../active/present'
import { deriveMasdar } from '../nominal/masdar'
import { deriveActiveParticiple, derivePassiveParticiple } from '../nominal/participle'
import { conjugatePassivePast } from '../passive/past'
import { conjugatePassivePresentMood } from '../passive/present'
import { getVerbById } from '../verbs'

describe("hn'-1-a-u (Wiktionary)", () => {
  test('active past', () => {
    expect(conjugatePast(getVerbById("hn'-1-a-u")!)).toMatchT({
      '1s': ['هَنَأْتُ'],
      '2ms': ['هَنَأْتَ'],
      '2fs': ['هَنَأْتِ'],
      '3ms': ['هَنَأَ'],
      '3fs': ['هَنَأَتْ'],
      '2d': ['هَنَأْتُمَا'],
      '3md': ['هَنَآ'],
      '3fd': ['هَنَأَتَا'],
      '1p': ['هَنَأْنَا'],
      '2mp': ['هَنَأْتُمْ'],
      '2fp': ['هَنَأْتُنَّ'],
      '3mp': ['هَنَؤُوا'],
      '3fp': ['هَنَأْنَ'],
    })
  })

  test('active present indicative', () => {
    expect(conjugatePresentMood(getVerbById("hn'-1-a-u")!, 'indicative')).toMatchT({
      '1s': ['أَهْنُؤُ'],
      '2ms': ['تَهْنُؤُ'],
      '2fs': ['تَهْنُئِينَ'],
      '3ms': ['يَهْنُؤُ'],
      '3fs': ['تَهْنُؤُ'],
      '2d': ['تَهْنُؤَانِ'],
      '3md': ['يَهْنُؤَانِ'],
      '3fd': ['تَهْنُؤَانِ'],
      '1p': ['نَهْنُؤُ'],
      '2mp': ['تَهْنُؤُونَ'],
      '2fp': ['تَهْنُؤْنَ'],
      '3mp': ['يَهْنُؤُونَ'],
      '3fp': ['يَهْنُؤْنَ'],
    })
  })

  test('active present subjunctive', () => {
    expect(conjugatePresentMood(getVerbById("hn'-1-a-u")!, 'subjunctive')).toMatchT({
      '1s': ['أَهْنُؤَ'],
      '2ms': ['تَهْنُؤَ'],
      '2fs': ['تَهْنُئِي'],
      '3ms': ['يَهْنُؤَ'],
      '3fs': ['تَهْنُؤَ'],
      '2d': ['تَهْنُؤَا'],
      '3md': ['يَهْنُؤَا'],
      '3fd': ['تَهْنُؤَا'],
      '1p': ['نَهْنُؤَ'],
      '2mp': ['تَهْنُؤُوا'],
      '2fp': ['تَهْنُؤْنَ'],
      '3mp': ['يَهْنُؤُوا'],
      '3fp': ['يَهْنُؤْنَ'],
    })
  })

  test('active present jussive', () => {
    expect(conjugatePresentMood(getVerbById("hn'-1-a-u")!, 'jussive')).toMatchT({
      '1s': ['أَهْنُؤْ'],
      '2ms': ['تَهْنُؤْ'],
      '2fs': ['تَهْنُئِي'],
      '3ms': ['يَهْنُؤْ'],
      '3fs': ['تَهْنُؤْ'],
      '2d': ['تَهْنُؤَا'],
      '3md': ['يَهْنُؤَا'],
      '3fd': ['تَهْنُؤَا'],
      '1p': ['نَهْنُؤْ'],
      '2mp': ['تَهْنُؤُوا'],
      '2fp': ['تَهْنُؤْنَ'],
      '3mp': ['يَهْنُؤُوا'],
      '3fp': ['يَهْنُؤْنَ'],
    })
  })

  test('active imperative', () => {
    expect(conjugateImperative(getVerbById("hn'-1-a-u")!)).toMatchObjectT({
      '2ms': ['اُهْنُؤْ'],
      '2fs': ['اُهْنُئِي'],
      '2d': ['اُهْنُؤَا'],
      '2mp': ['اُهْنُؤُوا'],
      '2fp': ['اُهْنُؤْنَ'],
    })
  })

  test('passive past', () => {
    expect(conjugatePassivePast(getVerbById("hn'-1-a-u")!)).toMatchT({
      '1s': ['هُنِئْتُ'],
      '2ms': ['هُنِئْتَ'],
      '2fs': ['هُنِئْتِ'],
      '3ms': ['هُنِئَ'],
      '3fs': ['هُنِئَتْ'],
      '2d': ['هُنِئْتُمَا'],
      '3md': ['هُنِئَا'],
      '3fd': ['هُنِئَتَا'],
      '1p': ['هُنِئْنَا'],
      '2mp': ['هُنِئْتُمْ'],
      '2fp': ['هُنِئْتُنَّ'],
      '3mp': ['هُنِئُوا'],
      '3fp': ['هُنِئْنَ'],
    })
  })

  test('passive present indicative', () => {
    expect(conjugatePassivePresentMood(getVerbById("hn'-1-a-u")!, 'indicative')).toMatchT({
      '1s': ['أُهْنَأُ'],
      '2ms': ['تُهْنَأُ'],
      '2fs': ['تُهْنَئِينَ'],
      '3ms': ['يُهْنَأُ'],
      '3fs': ['تُهْنَأُ'],
      '2d': ['تُهْنَآنِ'],
      '3md': ['يُهْنَآنِ'],
      '3fd': ['تُهْنَآنِ'],
      '1p': ['نُهْنَأُ'],
      '2mp': ['تُهْنَؤُونَ'],
      '2fp': ['تُهْنَأْنَ'],
      '3mp': ['يُهْنَؤُونَ'],
      '3fp': ['يُهْنَأْنَ'],
    })
  })

  test('passive present subjunctive', () => {
    expect(conjugatePassivePresentMood(getVerbById("hn'-1-a-u")!, 'subjunctive')).toMatchT({
      '1s': ['أُهْنَأَ'],
      '2ms': ['تُهْنَأَ'],
      '2fs': ['تُهْنَئِي'],
      '3ms': ['يُهْنَأَ'],
      '3fs': ['تُهْنَأَ'],
      '2d': ['تُهْنَآ'],
      '3md': ['يُهْنَآ'],
      '3fd': ['تُهْنَآ'],
      '1p': ['نُهْنَأَ'],
      '2mp': ['تُهْنَؤُوا'],
      '2fp': ['تُهْنَأْنَ'],
      '3mp': ['يُهْنَؤُوا'],
      '3fp': ['يُهْنَأْنَ'],
    })
  })

  test('passive present jussive', () => {
    expect(conjugatePassivePresentMood(getVerbById("hn'-1-a-u")!, 'jussive')).toMatchT({
      '1s': ['أُهْنَأْ'],
      '2ms': ['تُهْنَأْ'],
      '2fs': ['تُهْنَئِي'],
      '3ms': ['يُهْنَأْ'],
      '3fs': ['تُهْنَأْ'],
      '2d': ['تُهْنَآ'],
      '3md': ['يُهْنَآ'],
      '3fd': ['تُهْنَآ'],
      '1p': ['نُهْنَأْ'],
      '2mp': ['تُهْنَؤُوا'],
      '2fp': ['تُهْنَأْنَ'],
      '3mp': ['يُهْنَؤُوا'],
      '3fp': ['يُهْنَأْنَ'],
    })
  })

  test('active participle', () => {
    expect(deriveActiveParticiple(getVerbById("hn'-1-a-u")!)).toMatchT('هَانِئ')
  })

  test('passive participle', () => {
    expect(derivePassiveParticiple(getVerbById("hn'-1-a-u")!)).toMatchT('مَهْنُوء')
  })

  test('masdar', () => {
    expect(new Set(deriveMasdar(getVerbById("hn'-1-a-u")!))).toMatchT(new Set(['هَنْء', 'هِنْء', 'هَنَاء']))
  })
})
