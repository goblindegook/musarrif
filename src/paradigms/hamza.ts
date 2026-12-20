import {
  ALIF,
  ALIF_HAMZA,
  ALIF_HAMZA_BELOW,
  DAMMA,
  FATHA,
  HAMZA,
  HAMZA_ON_WAW,
  HAMZA_ON_YEH,
  KASRA,
  SHADDA,
  SUKOON,
  type Token,
  WAW,
  YEH,
} from './tokens'

export function seatHamzas(word: readonly Token[]): readonly Token[] {
  return word.map((token, index) => (token.equals(HAMZA) ? hamzaSeats(word, index)[0] : token))
}

// The preferred spelling comes first.
export function hamzaSeats(word: readonly Token[], index: number): readonly Token[] {
  const vowel = findVowel(word, index)
  if (index === 0) return [vowel?.equals(KASRA) ? ALIF_HAMZA_BELOW : ALIF_HAMZA]

  const before = word[index - 1]
  const previous = word[index - 2]

  // Mood endings never govern a final seat. Kasra belongs to the stem after a weak radical drops.
  if (!word.at(index + 2)) {
    if (vowel?.equals(KASRA)) {
      // Avoid two consecutive hamzas on alif (أَئِ، أَءِ).
      if (before.equals(ALIF) || previous?.equals(ALIF_HAMZA)) return [HAMZA_ON_YEH, HAMZA]
      if (before.equals(FATHA)) return [HAMZA_ON_YEH, ALIF_HAMZA, ALIF_HAMZA_BELOW]
      return [HAMZA_ON_YEH]
    }
    if (before.equals(SUKOON) && vowel?.equals(FATHA)) return [HAMZA, ALIF_HAMZA]
    return [seatStrongest(before)]
  }

  const longVowelBefore = longVowelAt(word, index - 2)
  const beforeLongU = longVowelAt(word, index + 1) === 'u'

  // Before -ū both seats occur, with the preceding vowel determining the preferred one.
  if (beforeLongU) {
    if (longVowelBefore === 'i') return [HAMZA_ON_YEH, HAMZA_ON_WAW]
    if (before.equals(ALIF)) return [HAMZA_ON_WAW, HAMZA_ON_YEH]
    if (longVowelBefore === 'u') return [HAMZA, HAMZA_ON_YEH]
  }

  if (before.equals(ALIF) && vowel?.equals(FATHA)) return [HAMZA]
  if (before.equals(SUKOON) && previous.equals(YEH)) return [beforeLongU ? HAMZA_ON_WAW : HAMZA_ON_YEH]
  if (longVowelBefore === 'i') return [HAMZA_ON_YEH]
  if (longVowelBefore === 'u') return [vowel?.equals(KASRA) ? HAMZA_ON_YEH : HAMZA]
  return [seatStrongest(before, vowel)]
}

// The strongest vowel around the hamza picks the seat: kasra, then damma, then fatha.
function seatStrongest(...vowels: readonly (Token | undefined)[]): Token {
  if (vowels.some((v) => v?.equals(KASRA))) return HAMZA_ON_YEH
  if (vowels.some((v) => v?.equals(DAMMA))) return HAMZA_ON_WAW
  if (vowels.some((v) => v?.equals(FATHA))) return ALIF_HAMZA
  return HAMZA
}

function longVowelAt(tokens: readonly Token[], index: number): 'i' | 'u' | undefined {
  const curr = tokens.at(index)
  const next = tokens.at(index + 1)

  if (curr?.equals(KASRA) && next?.equals(YEH)) return 'i'
  if (curr?.equals(DAMMA) && next?.equals(WAW)) return 'u'
}

function findVowel(tokens: readonly Token[], index: number): Token | undefined {
  const candidate = tokens.at(index + 1)
  // When geminated, the effective vowel is after the shadda:
  if (SHADDA.equals(candidate)) return findVowel(tokens, index + 1)
  return candidate?.oneOf(KASRA, FATHA, DAMMA) ? candidate : undefined
}
