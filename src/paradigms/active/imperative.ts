import { mapRecord } from '../../primitives/objects'
import { isFormIPresentVowel } from '../form-i-vowels'
import type { PronounId } from '../pronouns'
import {
  ALIF,
  DAMMA,
  FATHA,
  HAMZA,
  KASRA,
  longVowelA,
  longVowelI,
  longVowelU,
  SHADDA,
  SUKOON,
  WAW,
  YEH,
} from '../tokens'
import { isQuadriliteralVerb, type Verb } from '../verbs'
import { agreementMorpheme, type Morpheme, measureMorpheme, radicalMorpheme, Word } from '../word'
import { derivePresentMoodWords } from './present'

export function conjugateImperative(verb: Verb): Record<PronounId, readonly Word[]> {
  const [c1, c2, c3] = verb.root.tokens

  return mapRecord(derivePresentMoodWords(verb, 'jussive'), (jussives, pronounId) => {
    if (!pronounId.startsWith('2')) return []

    return jussives
      .map((jussive): readonly Morpheme[] => {
        const jussiveMorphemes = jussive.morphemes.filter((m) => m.role !== 'elided')
        const stem = jussiveMorphemes.slice(1)
        // The written-out doubled form (يَمْدُدْ) keeps the first radical without a vowel, like the feminine plural.
        const isWrittenOut = stem.at(1)?.equals([SUKOON]) === true

        if (isQuadriliteralVerb(verb)) {
          const quadriliteralStem = verb.form === 1 && c1.isHamza ? [radicalMorpheme(c1), ...stem.slice(1)] : stem
          return quadriliteralStem.at(1)?.equals([SUKOON])
            ? // Words cannot start with two consecutive consonants, add alif al-wasl:
              [measureMorpheme(ALIF, KASRA), ...quadriliteralStem]
            : quadriliteralStem
        }

        switch (verb.form) {
          case 1: {
            const isPatternI = isFormIPresentVowel(verb, KASRA)
            const isPatternU = isFormIPresentVowel(verb, DAMMA)
            const patternLongVowel = isPatternU ? longVowelU : longVowelI

            if (c1.isWeak) {
              if (c2.equals(c3) && isWrittenOut) return [measureMorpheme(ALIF, ...patternLongVowel), ...stem.slice(2)]
              if (c1.equals(YEH)) return [measureMorpheme(ALIF, ...patternLongVowel), ...stem.slice(2)]
              if (c1.equals(WAW) && isPatternU && !c2.equals(c3))
                return [measureMorpheme(ALIF, ...patternLongVowel), ...stem.slice(2)]
              if (c1.equals(WAW) && !c2.equals(c3) && stem.at(0)?.equals([WAW]))
                return [measureMorpheme(ALIF, ...longVowelI), ...stem.slice(2)]
              if (c2.isHamza) return [radicalMorpheme(HAMZA), ...stem.slice(1)]
            }

            if (c1.isHamza) {
              if (verb.contractedImperative) return jussiveMorphemes.slice(3)

              if (c3.isWeak) {
                const [vowel, ...ending] = jussiveMorphemes.slice(4).flatMap((m) => m.tokens)
                return [
                  measureMorpheme(ALIF, KASRA),
                  radicalMorpheme(c1),
                  measureMorpheme(SUKOON),
                  radicalMorpheme(c2),
                  measureMorpheme(isPatternI ? vowel : FATHA),
                  agreementMorpheme(...ending),
                ]
              }

              if (c2.equals(c3) && !isWrittenOut) return [radicalMorpheme(HAMZA), ...stem.slice(1)]

              if (c2.isWeak) return [radicalMorpheme(HAMZA), ...stem.slice(1)]

              return [
                measureMorpheme(ALIF, isPatternU ? DAMMA : KASRA),
                radicalMorpheme(c1),
                measureMorpheme(SUKOON),
                ...jussiveMorphemes.slice(3),
              ]
            }

            // Words cannot start with two consecutive consonants, add alif al-wasl:
            if (stem.at(1)?.startsWith([SUKOON])) return [measureMorpheme(ALIF, isPatternU ? DAMMA : KASRA), ...stem]

            return stem
          }

          case 2:
          case 3: {
            return c1.isHamza ? [radicalMorpheme(HAMZA), ...stem.slice(1)] : stem
          }

          case 4: {
            if (c1.isHamza) return [measureMorpheme(HAMZA, ...longVowelA), ...stem.slice(1)]

            if (c1.isWeak && (c3.isWeak || !c2.equals(c3))) {
              // The jussive groups the first two radicals together. Restore the sukūn between them.
              if (c3.isWeak && pronounId !== '2ms')
                return [
                  measureMorpheme(HAMZA, FATHA),
                  radicalMorpheme(c1),
                  measureMorpheme(SUKOON),
                  radicalMorpheme(c2),
                  agreementMorpheme(...stem.slice(1).flatMap((m) => m.tokens)),
                ]
              return [
                measureMorpheme(HAMZA, FATHA),
                radicalMorpheme(c1),
                measureMorpheme(SUKOON),
                radicalMorpheme(c2),
                ...stem.slice(1),
              ]
            }
            return [measureMorpheme(HAMZA, FATHA), ...stem]
          }

          case 5: {
            const shaddaIndex = stem.findIndex((m) => m.includes(SHADDA))
            return [...stem.slice(0, shaddaIndex - 2), measureMorpheme(FATHA), ...stem.slice(shaddaIndex - 1)]
          }

          case 8: {
            if (c1.isHamza && c2.equals(c3))
              return [measureMorpheme(ALIF, KASRA), radicalMorpheme(c1), ...stem.slice(1)]
            return [measureMorpheme(ALIF, KASRA), ...stem]
          }

          case 7:
          case 9:
          case 10: {
            return [measureMorpheme(ALIF, KASRA), ...stem]
          }
        }

        return stem
      })
      .flatMap((morphemes) => new Word(morphemes).spellings())
  })
}
