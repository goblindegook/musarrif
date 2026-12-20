import { mapRecord } from '../../primitives/objects'
import type { PronounId } from '../pronouns'
import { isDual, isFemininePlural, isMasculinePlural } from '../pronouns'
import { derivedRadicals } from '../roots'
import type { Mood } from '../tense'
import {
  ALIF,
  ALIF_HAMZA,
  ALIF_MAQSURA,
  DAL,
  DAMMA,
  FATHA,
  KASRA,
  NOON,
  resolveFormVIIIInfixConsonant,
  SEEN,
  SHADDA,
  SUKOON,
  TEH,
  type Token,
  WAW,
  YEH,
} from '../tokens'
import { type FormIVerb, isQuadriliteralVerb, type NonFormIVerb, type QuadriliteralVerb, type Verb } from '../verbs'
import { agreementMorpheme, elidedMorpheme, type Morpheme, measureMorpheme, radicalMorpheme, Word } from '../word'
import { constrainPassiveConjugation } from './support'

function regularSuffix(mood: Mood, pronounId: PronounId): readonly Morpheme[] {
  if (isFemininePlural(pronounId)) return [agreementMorpheme(SUKOON, NOON, FATHA)]
  if (isDual(pronounId))
    return mood === 'indicative'
      ? [agreementMorpheme(FATHA, ALIF, NOON, KASRA)]
      : [agreementMorpheme(FATHA, ALIF), elidedMorpheme(NOON, KASRA)]
  if (isMasculinePlural(pronounId))
    return mood === 'indicative'
      ? [agreementMorpheme(DAMMA, WAW, NOON, FATHA)]
      : [agreementMorpheme(DAMMA, WAW, ALIF), elidedMorpheme(NOON, FATHA)]
  if (pronounId === '2fs')
    return mood === 'indicative'
      ? [agreementMorpheme(KASRA, YEH, NOON, FATHA)]
      : [agreementMorpheme(KASRA, YEH), elidedMorpheme(NOON, FATHA)]

  return [agreementMorpheme(mood === 'indicative' ? DAMMA : mood === 'subjunctive' ? FATHA : SUKOON)]
}

function buildC1SegmentFormI(verb: FormIVerb, pronounId: PronounId): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens

  if (c2.equals(c3)) {
    if (!isFemininePlural(pronounId)) return [radicalMorpheme(c1), measureMorpheme(FATHA)]
    return c1.isWeak ? [radicalMorpheme(c1)] : [radicalMorpheme(c1), measureMorpheme(SUKOON)]
  }

  if (c2.isWeak && !c3.isWeak) return [radicalMorpheme(c1), measureMorpheme(FATHA)]

  if (c1.isHamza && pronounId === '1s') return [radicalMorpheme(WAW)]

  if (c1.equals(YEH)) return [radicalMorpheme(WAW)]

  if (c1.isWeak || verb.hamzaElision) return [radicalMorpheme(c1)]

  return [radicalMorpheme(c1), measureMorpheme(SUKOON)]
}

function buildC2SegmentFormI(verb: FormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [, c2, c3] = verb.root.tokens

  if (verb.hamzaElision) return []

  if (c2.equals(c3)) {
    if (isFemininePlural(pronounId)) return [radicalMorpheme(c2), measureMorpheme(FATHA)]
    return [radicalMorpheme(c2), measureMorpheme(SUKOON), radicalMorpheme(c3)]
  }

  if (c3.isWeak) return [radicalMorpheme(c2)]

  if (!c2.isWeak) return [radicalMorpheme(c2), measureMorpheme(FATHA)]

  return hasClosedFinalSyllable(mood, pronounId) ? [] : [radicalMorpheme(ALIF)]
}

function buildC3SegmentFormI(verb: FormIVerb, pronounId: PronounId): readonly Morpheme[] {
  const [, c2, c3] = verb.root.tokens
  if (c3.isWeak || (c2.equals(c3) && !isFemininePlural(pronounId))) return []
  return [radicalMorpheme(c3)]
}

function buildSuffixFormI(verb: FormIVerb, mood: Mood, pronounId: PronounId): readonly Morpheme[] {
  const [, c2, c3] = verb.root.tokens
  if (c2.equals(c3)) return geminateSuffix(mood, pronounId)
  if (c3.isWeak) return [measureMorpheme(FATHA), ...defectiveSuffix(mood, pronounId)]
  return regularSuffix(mood, pronounId)
}

function derivePassivePresentStemFormI(verb: FormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  return [
    ...buildC1SegmentFormI(verb, pronounId),
    ...buildC2SegmentFormI(verb, pronounId, mood),
    ...buildC3SegmentFormI(verb, pronounId),
    ...buildSuffixFormI(verb, mood, pronounId),
  ]
}

function derivePassivePresentStemFormII(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = derivedRadicals(verb.root.tokens)

  return [
    radicalMorpheme(c1),
    measureMorpheme(FATHA),
    radicalMorpheme(c2),
    measureMorpheme(SHADDA),
    measureMorpheme(FATHA),
    ...finalRadical(c3, mood, pronounId, c2.equals(c3)),
  ]
}

function derivePassivePresentStemFormIII(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens
  const prefix = [radicalMorpheme(c1), measureMorpheme(FATHA, ALIF), radicalMorpheme(c2)]

  if (c2.equals(c3)) {
    if (isFemininePlural(pronounId))
      return [...prefix, measureMorpheme(FATHA), radicalMorpheme(c3), ...geminateSuffix(mood, pronounId)]
    return [...prefix, measureMorpheme(SHADDA), ...geminateSuffix(mood, pronounId)]
  }

  return [...prefix, measureMorpheme(FATHA), ...finalRadical(c3, mood, pronounId)]
}

function derivePassivePresentStemFormIV(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = derivedRadicals(verb.root.tokens)
  const moodSuffix = regularSuffix(mood, pronounId)
  const initial = c1.equals(YEH) ? WAW : c1

  if (verb.hamzaElision) return [radicalMorpheme(initial), measureMorpheme(FATHA), ...defectiveSuffix(mood, pronounId)]

  if (!c3.isWeak && c2.isWeak) {
    if (hasClosedFinalSyllable(mood, pronounId))
      return [radicalMorpheme(initial), measureMorpheme(FATHA), radicalMorpheme(c3), ...moodSuffix]
    return [radicalMorpheme(initial), measureMorpheme(FATHA), radicalMorpheme(ALIF), radicalMorpheme(c3), ...moodSuffix]
  }

  if (!c3.isWeak && c2.equals(c3)) {
    if (isFemininePlural(pronounId))
      return [
        radicalMorpheme(initial),
        measureMorpheme(SUKOON),
        radicalMorpheme(c2),
        measureMorpheme(FATHA),
        radicalMorpheme(c3),
        ...geminateSuffix(mood, pronounId),
      ]
    return [
      radicalMorpheme(initial),
      measureMorpheme(FATHA),
      radicalMorpheme(c2),
      measureMorpheme(SUKOON),
      radicalMorpheme(c3),
      ...geminateSuffix(mood, pronounId),
    ]
  }

  return [
    radicalMorpheme(initial),
    ...(c1.isWeak ? [] : [measureMorpheme(SUKOON)]),
    radicalMorpheme(c2),
    measureMorpheme(FATHA),
    ...finalRadical(c3, mood, pronounId, c2.equals(c3)),
  ]
}

function derivePassivePresentStemFormV(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens

  return [
    measureMorpheme(TEH, FATHA),
    radicalMorpheme(c1),
    measureMorpheme(FATHA),
    radicalMorpheme(c2),
    measureMorpheme(SHADDA, FATHA),
    ...finalRadical(c3, mood, pronounId, c2.equals(YEH)),
  ]
}

function derivePassivePresentStemFormVI(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens
  const prefix = [measureMorpheme(TEH, FATHA), radicalMorpheme(c1), measureMorpheme(FATHA, ALIF), radicalMorpheme(c2)]

  if (!c3.isWeak && c2.equals(c3)) {
    if (isFemininePlural(pronounId))
      return [...prefix, measureMorpheme(FATHA), radicalMorpheme(c3), ...regularSuffix(mood, pronounId)]

    return [...prefix, measureMorpheme(SUKOON), radicalMorpheme(c3), ...geminateSuffix(mood, pronounId)]
  }

  return [...prefix, measureMorpheme(FATHA), ...finalRadical(c3, mood, pronounId, c2.equals(YEH))]
}

function derivePassivePresentStemFormVII(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens
  const prefix = [measureMorpheme(NOON, SUKOON), radicalMorpheme(c1), measureMorpheme(FATHA)]

  if (c2.equals(c3)) {
    if (isFemininePlural(pronounId))
      return [
        ...prefix,
        radicalMorpheme(c2),
        measureMorpheme(FATHA),
        radicalMorpheme(c3),
        ...regularSuffix(mood, pronounId),
      ]
    return [
      ...prefix,
      radicalMorpheme(c2),
      measureMorpheme(SUKOON),
      radicalMorpheme(c3),
      ...geminateSuffix(mood, pronounId),
    ]
  }

  if (!c3.isWeak && c2.isWeak) {
    const longVowel = hasClosedFinalSyllable(mood, pronounId) ? [] : [radicalMorpheme(ALIF)]
    return [...prefix, ...longVowel, radicalMorpheme(c3), ...regularSuffix(mood, pronounId)]
  }

  return [...prefix, radicalMorpheme(c2), measureMorpheme(FATHA), ...finalRadical(c3, mood, pronounId)]
}

function derivePassivePresentStemFormVIII(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens
  const infix = resolveFormVIIIInfixConsonant(c1)
  const moodSuffix = regularSuffix(mood, pronounId)

  if (c2.equals(c3)) {
    if (isFemininePlural(pronounId))
      return [
        radicalMorpheme(c1),
        measureMorpheme(SUKOON),
        measureMorpheme(infix, FATHA),
        radicalMorpheme(c2),
        measureMorpheme(FATHA),
        radicalMorpheme(c3),
        ...moodSuffix,
      ]
    return [
      radicalMorpheme(c1),
      measureMorpheme(SUKOON),
      measureMorpheme(infix, FATHA),
      radicalMorpheme(c2),
      measureMorpheme(SUKOON),
      radicalMorpheme(c3),
      ...geminateSuffix(mood, pronounId),
    ]
  }

  if (c1.isWeak || c1.isHamza)
    return [
      measureMorpheme(TEH, SHADDA, FATHA),
      radicalMorpheme(c2),
      measureMorpheme(FATHA),
      ...finalRadical(c3, mood, pronounId),
    ]

  const prefix = [radicalMorpheme(c1), measureMorpheme(SUKOON, infix, FATHA)]
  const closed = hasClosedFinalSyllable(mood, pronounId)

  if (!c3.isWeak && !c3.isHamza && (c2.equals(YEH) || (c2.isWeak && !infix.equals(DAL))))
    return [...prefix, ...(closed ? [] : [radicalMorpheme(ALIF)]), radicalMorpheme(c3), ...moodSuffix]

  if (c2.isWeak && c3.isHamza) {
    if (closed) return [...prefix, radicalMorpheme(c3), ...moodSuffix]
    return [radicalMorpheme(c1), measureMorpheme(SUKOON, infix, FATHA, ALIF), radicalMorpheme(c3), ...moodSuffix]
  }

  return [...prefix, radicalMorpheme(c2), measureMorpheme(FATHA), ...finalRadical(c3, mood, pronounId)]
}

function derivePassivePresentStemFormIX(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = verb.root.tokens

  return [
    radicalMorpheme(c1),
    measureMorpheme(SUKOON),
    radicalMorpheme(c2),
    measureMorpheme(FATHA),
    radicalMorpheme(c3),
    measureMorpheme(isFemininePlural(pronounId) ? FATHA : SUKOON),
    radicalMorpheme(c3),
    ...geminateSuffix(mood, pronounId),
  ]
}

function derivePassivePresentStemFormX(verb: NonFormIVerb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  const [c1, c2, c3] = derivedRadicals(verb.root.tokens)
  const prefix = [measureMorpheme(SEEN, SUKOON, TEH, FATHA), radicalMorpheme(c1)]
  const moodSuffix = regularSuffix(mood, pronounId)

  if (!c3.isWeak && c2.equals(c3)) {
    if (isFemininePlural(pronounId))
      return [
        ...prefix,
        measureMorpheme(SUKOON),
        radicalMorpheme(c2),
        measureMorpheme(FATHA),
        radicalMorpheme(c3),
        ...geminateSuffix(mood, pronounId),
      ]
    return [
      ...prefix,
      measureMorpheme(FATHA),
      radicalMorpheme(c2),
      measureMorpheme(SHADDA),
      ...geminateSuffix(mood, pronounId),
    ]
  }

  if (!c3.isWeak && c2.isWeak) {
    const longVowel = hasClosedFinalSyllable(mood, pronounId) ? [] : [radicalMorpheme(ALIF)]
    return [...prefix, measureMorpheme(FATHA), ...longVowel, radicalMorpheme(c3), ...moodSuffix]
  }

  return [
    ...prefix,
    measureMorpheme(SUKOON),
    radicalMorpheme(c2),
    measureMorpheme(FATHA),
    ...finalRadical(c3, mood, pronounId, c2.equals(YEH)),
  ]
}

function derivePassivePresentStemFormIq(
  verb: QuadriliteralVerb,
  pronounId: PronounId,
  mood: Mood,
): readonly Morpheme[] {
  const [c1, c2, c3, c4] = verb.root.tokens
  return [
    radicalMorpheme(c1),
    measureMorpheme(FATHA),
    radicalMorpheme(c2),
    measureMorpheme(SUKOON),
    radicalMorpheme(c3),
    measureMorpheme(FATHA),
    radicalMorpheme(c4),
    ...regularSuffix(mood, pronounId),
  ]
}

function derivePassivePresentStemFormIIq(
  verb: QuadriliteralVerb,
  pronounId: PronounId,
  mood: Mood,
): readonly Morpheme[] {
  const [c1, c2, c3, c4] = verb.root.tokens
  return [
    measureMorpheme(TEH, FATHA),
    radicalMorpheme(c1),
    measureMorpheme(FATHA),
    radicalMorpheme(c2),
    measureMorpheme(SUKOON),
    radicalMorpheme(c3),
    measureMorpheme(FATHA),
    radicalMorpheme(c4),
    ...regularSuffix(mood, pronounId),
  ]
}

function derivePassivePresentStemFormIIIq(
  verb: QuadriliteralVerb,
  pronounId: PronounId,
  mood: Mood,
): readonly Morpheme[] {
  const [c1, c2, c3, c4] = verb.root.tokens
  return [
    radicalMorpheme(c1),
    measureMorpheme(SUKOON),
    radicalMorpheme(c2),
    measureMorpheme(FATHA, NOON, SUKOON),
    radicalMorpheme(c3),
    measureMorpheme(FATHA),
    radicalMorpheme(c4),
    ...regularSuffix(mood, pronounId),
  ]
}

function derivePassivePresentStemFormIVq(
  verb: QuadriliteralVerb,
  pronounId: PronounId,
  mood: Mood,
): readonly Morpheme[] {
  const [c1, c2, c3, c4] = verb.root.tokens
  const geminate = isFemininePlural(pronounId)
    ? [measureMorpheme(SUKOON), radicalMorpheme(c4), measureMorpheme(FATHA), radicalMorpheme(c4)]
    : [measureMorpheme(FATHA), radicalMorpheme(c4), measureMorpheme(SHADDA)]

  return [
    radicalMorpheme(c1),
    measureMorpheme(SUKOON),
    radicalMorpheme(c2),
    measureMorpheme(FATHA),
    radicalMorpheme(c3),
    ...geminate,
    ...geminateSuffix(mood, pronounId),
  ]
}

// Feminine plural -na and the bare jussive sukūn close the stem's last syllable, which shortens
// a hollow stem's long vowel (يُقَلْنَ، لَمْ يُقَلْ).
function hasClosedFinalSyllable(mood: Mood, pronounId: PronounId): boolean {
  return regularSuffix(mood, pronounId).at(0)?.startsWith([SUKOON]) === true
}

// A weak final radical fuses into the defective ending; a sound one takes the mood ending.
function finalRadical(c3: Token, mood: Mood, pronounId: PronounId, isGeminateRoot?: boolean): readonly Morpheme[] {
  if (c3.isWeak) return defectiveSuffix(mood, pronounId, isGeminateRoot)
  return [radicalMorpheme(c3), ...regularSuffix(mood, pronounId)]
}

function geminateSuffix(mood: Mood, pronounId: PronounId): readonly Morpheme[] {
  return regularSuffix(mood === 'jussive' ? 'subjunctive' : mood, pronounId)
}

function defectiveSuffix(mood: Mood, pronounId: PronounId, isGeminateRoot?: boolean): readonly Morpheme[] {
  if (isDual(pronounId))
    return mood === 'indicative'
      ? [agreementMorpheme(YEH, FATHA, ALIF, NOON, KASRA)]
      : [agreementMorpheme(YEH, FATHA, ALIF), elidedMorpheme(NOON, KASRA)]
  if (isMasculinePlural(pronounId))
    return mood === 'indicative'
      ? [agreementMorpheme(WAW, SUKOON, NOON, FATHA)]
      : [agreementMorpheme(WAW, SUKOON, ALIF), elidedMorpheme(NOON, FATHA)]
  if (pronounId === '2fs')
    return mood === 'indicative'
      ? [agreementMorpheme(YEH, SUKOON, NOON, FATHA)]
      : [agreementMorpheme(YEH, SUKOON), elidedMorpheme(NOON, FATHA)]

  // The yāʾ before ـْنَ is the final radical resurfacing as a consonant, not part of the ending.
  if (isFemininePlural(pronounId)) return [radicalMorpheme(YEH), agreementMorpheme(SUKOON, NOON, FATHA)]

  if (mood === 'jussive') return []

  if (isGeminateRoot) return [measureMorpheme(ALIF)]

  return [measureMorpheme(ALIF_MAQSURA)]
}

function derivePassivePresentStem(verb: Verb, pronounId: PronounId, mood: Mood): readonly Morpheme[] {
  if (isQuadriliteralVerb(verb)) {
    switch (verb.form) {
      case 1:
        return derivePassivePresentStemFormIq(verb, pronounId, mood)
      case 2:
        return derivePassivePresentStemFormIIq(verb, pronounId, mood)
      case 3:
        return derivePassivePresentStemFormIIIq(verb, pronounId, mood)
      case 4:
        return derivePassivePresentStemFormIVq(verb, pronounId, mood)
    }
  }

  switch (verb.form) {
    case 1:
      return derivePassivePresentStemFormI(verb, pronounId, mood)
    case 2:
      return derivePassivePresentStemFormII(verb, pronounId, mood)
    case 3:
      return derivePassivePresentStemFormIII(verb, pronounId, mood)
    case 4:
      return derivePassivePresentStemFormIV(verb, pronounId, mood)
    case 5:
      return derivePassivePresentStemFormV(verb, pronounId, mood)
    case 6:
      return derivePassivePresentStemFormVI(verb, pronounId, mood)
    case 7:
      return derivePassivePresentStemFormVII(verb, pronounId, mood)
    case 8:
      return derivePassivePresentStemFormVIII(verb, pronounId, mood)
    case 9:
      return derivePassivePresentStemFormIX(verb, pronounId, mood)
    case 10:
      return derivePassivePresentStemFormX(verb, pronounId, mood)
  }
}

function stemVariants(verb: Verb, pronounId: PronounId, mood: Mood): readonly (readonly Morpheme[])[] {
  const stem = derivePassivePresentStem(verb, pronounId, mood)
  const final = stem.at(-1)

  // A jussive that keeps a fatḥa on a sound final radical is the contracted doubled form (يُمَدَّ).
  // It also takes kasra (يُمَدِّ) and the feminine plural stem without its ending (يُمْدَدْ).
  if (mood !== 'jussive' || verb.root.tokens.at(-1)?.isWeak || !final?.equals([FATHA])) return [stem]

  return [
    stem,
    stem.with(-1, final.with(-1, KASRA)),
    [...derivePassivePresentStem(verb, '3fp', mood).slice(0, -1), agreementMorpheme(SUKOON)],
  ]
}

export function conjugatePassivePresentMood(verb: Verb, mood: Mood): Record<PronounId, readonly Word[]> {
  return constrainPassiveConjugation(
    verb,
    mapRecord(
      {
        '1s': agreementMorpheme(ALIF_HAMZA, DAMMA),
        '2ms': agreementMorpheme(TEH, DAMMA),
        '2fs': agreementMorpheme(TEH, DAMMA),
        '3ms': agreementMorpheme(YEH, DAMMA),
        '3fs': agreementMorpheme(TEH, DAMMA),
        '2d': agreementMorpheme(TEH, DAMMA),
        '3md': agreementMorpheme(YEH, DAMMA),
        '3fd': agreementMorpheme(TEH, DAMMA),
        '1p': agreementMorpheme(NOON, DAMMA),
        '2mp': agreementMorpheme(TEH, DAMMA),
        '2fp': agreementMorpheme(TEH, DAMMA),
        '3mp': agreementMorpheme(YEH, DAMMA),
        '3fp': agreementMorpheme(YEH, DAMMA),
      },
      (prefix, pronounId) => {
        const toWord = (stem: readonly Morpheme[]): Word =>
          pronounId === '1s' &&
          stem.at(0)?.at(0)?.isHamza &&
          ([4, 8].includes(verb.form) || stem.at(1)?.equals([SUKOON]))
            ? new Word([prefix, radicalMorpheme(WAW), ...stem.slice(stem.at(1)?.equals([SUKOON]) ? 2 : 1)])
            : new Word([prefix, ...stem])

        return stemVariants(verb, pronounId, mood).flatMap((stem) => toWord(stem).spellings())
      },
    ),
  )
}
