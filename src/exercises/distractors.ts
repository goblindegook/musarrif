import { shuffle } from '@pacote/shuffle'
import { analyse, type Reading } from '../paradigms/analyser'
import {
  ALIF,
  ALIF_MAQSURA,
  applyDiacriticsPreference,
  detokenize,
  type Token,
  tokenize,
  WAW,
  YEH,
} from '../paradigms/tokens'
import { type DisplayVerb, type Verb, verbs } from '../paradigms/verbs'
import { exerciseDiacritics, random, randomGeneratedVerb } from './dimensions'

type DistractorGenerator = () => string
type DistractorNormaliser = (distractor: string) => string

const WEAK_LETTER_REPLACEMENTS = [WAW, YEH, ALIF, ALIF_MAQSURA]

const RANDOM_LETTERS = [...Array.from(new Set(verbs.flatMap((verb) => verb.root.tokens))), WAW, YEH, ALIF, ALIF_MAQSURA]

export function readingsOf(word: string): readonly Reading[] {
  return analyse(word).filter((reading) => exerciseDiacritics(reading.form) === word)
}

export function randomizeOptions(
  answer: string,
  generators: readonly DistractorGenerator[],
  isAlsoCorrect: (candidate: string) => boolean = () => false,
  normalizers: readonly DistractorNormaliser[] = [],
): string[] {
  const options = new Set([answer])

  const allNormalizers = [...normalizers, exerciseDiacritics]

  while (options.size < 4) {
    const candidate = allNormalizers.reduce((c, normalizer) => normalizer(c), random(generators)())
    if (!isAlsoCorrect(candidate)) options.add(candidate)
  }

  return shuffle(Array.from(options))
}

export function weakAlternativeRootDistractor(correct: string): DistractorGenerator {
  const letters = tokenize(correct)
  const weakAlternatives = letters.flatMap((letter, index) => {
    if (!letter.isWeak) return []
    return WEAK_LETTER_REPLACEMENTS.filter((replacement) => !letter.equals(replacement)).map((replacement) => {
      const next = [...letters]
      next[index] = replacement
      return detokenize(next)
    })
  })

  return () => random(weakAlternatives)
}

function mixedWordDistractor(word: string, size: number): DistractorGenerator {
  const letters = tokenize(applyDiacriticsPreference(word, 'none'))

  return () => {
    const sourceOffset = Math.floor(Math.random() * letters.length)
    if (letters.length >= size || size <= 1) return cyclicSlice(letters, size, sourceOffset)

    const fromWordLength = 1 + Math.floor(Math.random() * (size - 1))
    const randomOffset = Math.floor(Math.random() * RANDOM_LETTERS.length)
    return (
      cyclicSlice(letters, fromWordLength, sourceOffset) +
      cyclicSlice(RANDOM_LETTERS, size - fromWordLength, randomOffset)
    )
  }
}

export function wordSliceDistractor(word: string, size: number): DistractorGenerator {
  let offset = 1
  const letters = tokenize(applyDiacriticsPreference(word, 'none'))
  return () => cyclicSlice(letters, size, offset++)
}

function cyclicSlice(pool: readonly Token[], length: number, offset: number): string {
  return detokenize(Array.from({ length }, (_, index) => pool[(index + offset) % pool.length]))
}

export function singleLetterWordDistractor(word: string): DistractorGenerator {
  const chars = tokenize(word)
  const letterIndices = chars.map((_c, i) => i).filter((i) => !chars[i].isCombiningMark)

  return () => {
    const index = random(letterIndices)
    const replacements = RANDOM_LETTERS.filter((letter) => !letter.equals(chars[index]))
    const candidate = [...chars]
    candidate[index] = random(replacements)
    return detokenize(candidate)
  }
}

export function rootDistractors({ root }: Verb, word: string): readonly DistractorGenerator[] {
  return [
    singleLetterWordDistractor(root.text),
    wordSliceDistractor(word, root.tokens.length),
    mixedWordDistractor(word, root.tokens.length),
    ...(root.tokens.some((letter) => letter.isWeak) ? [weakAlternativeRootDistractor(root.text)] : []),
  ]
}

export function lemmaDistractors(verb: DisplayVerb): readonly DistractorGenerator[] {
  const root = verb.root.text
  return [
    () => randomGeneratedVerb(root).lemma,
    () => randomGeneratedVerb(singleLetterWordDistractor(root)(), verb.form).lemma,
    () => randomGeneratedVerb(singleLetterWordDistractor(root)()).lemma,
    ...(verb.root.tokens.some((letter) => letter.isWeak)
      ? [() => randomGeneratedVerb(weakAlternativeRootDistractor(root)(), verb.form).lemma]
      : []),
  ]
}
