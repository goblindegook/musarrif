import { shuffle } from '@pacote/shuffle'
import { conjugate } from '../../../paradigms/conjugation'
import { resolveVerbExplanationLayers } from '../../../paradigms/explanation'
import type { PronounId } from '../../../paradigms/pronouns'
import type { VerbTense } from '../../../paradigms/tense'
import { type DisplayVerb, formsForRoot, getVerb } from '../../../paradigms/verbs'
import {
  type DimensionProfile,
  exerciseDiacritics,
  normalizeExercisePronoun,
  type PronounsLevel,
  pronounPool,
  randomPronoun,
  randomTense,
  randomVerb,
  type TensesLevel,
  tensePool,
} from '../../dimensions'
import { defineExercise } from '../../exercises'

function distractorPronouns(tense: VerbTense, profile: DimensionProfile): readonly PronounId[] {
  const pool = pronounPool(profile.pronouns)
  if (tense === 'active.imperative') return pool.filter((p) => p.startsWith('2'))
  return pool
}

function buildSiblings(verb: DisplayVerb): DisplayVerb[] {
  return formsForRoot(verb.root.text)
    .filter((f) => f !== verb.form)
    .map((form) => (form === 1 ? getVerb(verb.root.text, 1, 'a-a') : getVerb(verb.root.text, form)))
}

function easyCandidates(
  targetTense: VerbTense,
  targetPronoun: PronounId,
  verb: DisplayVerb,
  profile: DimensionProfile,
): string[] {
  // Use minimum pools for distractor generation to ensure variety
  const tensesLevel = Math.max(profile.tenses, 3) as TensesLevel
  const pronounsLevel = Math.max(profile.pronouns, 2) as PronounsLevel
  return buildSiblings(verb).flatMap((v) =>
    tensePool(tensesLevel)
      .filter((t) => t !== targetTense)
      .flatMap((t) => {
        const table = conjugate(v, t)
        return distractorPronouns(t, { ...profile, tenses: tensesLevel, pronouns: pronounsLevel })
          .filter((p) => p !== targetPronoun)
          .map((p) => String(table[p][0] ?? ''))
      }),
  )
}

function mediumCandidates(
  verb: DisplayVerb,
  targetTense: VerbTense,
  targetPronoun: PronounId,
  profile: DimensionProfile,
): string[] {
  const siblings = buildSiblings(verb)
  return [
    ...tensePool(profile.tenses)
      .filter((t) => t !== targetTense)
      .flatMap((t) => {
        const table = conjugate(verb, t)
        return distractorPronouns(t, profile)
          .filter((p) => p !== targetPronoun)
          .map((p) => String(table[p][0] ?? ''))
      }),
    ...siblings.flatMap((sibling) => {
      const table = conjugate(sibling, targetTense)
      return distractorPronouns(targetTense, profile)
        .filter((p) => p !== targetPronoun)
        .map((p) => String(table[p][0] ?? ''))
    }),
    ...siblings.flatMap((sibling) =>
      tensePool(profile.tenses)
        .filter((t) => t !== targetTense)
        .map((t) => String(conjugate(sibling, t)[targetPronoun][0] ?? '')),
    ),
  ]
}

function hardCandidates(
  verb: DisplayVerb,
  targetTense: VerbTense,
  targetPronoun: PronounId,
  profile: DimensionProfile,
): string[] {
  const table = conjugate(verb, targetTense)
  return [
    ...distractorPronouns(targetTense, profile)
      .filter((p) => p !== targetPronoun)
      .map((p) => String(table[p][0] ?? '')),
    ...tensePool(profile.tenses)
      .filter((t) => t !== targetTense)
      .map((t) => String(conjugate(verb, t)[targetPronoun][0] ?? '')),
    ...buildSiblings(verb).map((sibling) => String(conjugate(sibling, targetTense)[targetPronoun][0] ?? '')),
  ]
}

export const conjugationExercise = defineExercise(
  'production',
  'conjugation',
  (profile, constraints) => {
    const verb = randomVerb(profile, constraints)
    const word = exerciseDiacritics(verb.lemma)
    const tense = constraints?.tense ?? randomTense(verb, profile.tenses)
    const pronoun = normalizeExercisePronoun(
      verb,
      tense,
      constraints?.pronoun ?? randomPronoun(verb, tense, profile.pronouns),
    )
    const answerText = conjugate(verb, tense)[pronoun].map(String)
    const answer = exerciseDiacritics(answerText[0] ?? '')

    const raw =
      profile.pronouns >= 2 && profile.tenses >= 2
        ? hardCandidates(verb, tense, pronoun, profile)
        : profile.pronouns < 2 && profile.tenses < 2
          ? easyCandidates(tense, pronoun, verb, profile)
          : mediumCandidates(verb, tense, pronoun, profile)

    const candidates = new Set(raw.map((r) => exerciseDiacritics(r)))
    candidates.delete('')
    candidates.delete(answer)
    const uniqueOptions = new Set<string>([answer])
    for (const candidate of shuffle(Array.from(candidates))) {
      if (uniqueOptions.size >= 4) break
      uniqueOptions.add(candidate)
    }
    const options = shuffle(Array.from(uniqueOptions))

    return {
      dimensions: ['tenses', 'pronouns', 'forms', 'rootTypes'],
      tense,
      pronoun,
      withVoice: profile.tenses >= 4,
      word,
      spokenWord: verb.lemma,
      options,
      answer: options.indexOf(answer),
      answerText,
      card: { root: verb.root.text, form: verb.form, tense, pronoun },
      explanation: resolveVerbExplanationLayers(verb, tense, pronoun),
      inputModes: ['multiple-choice', 'keyboard', 'speech'],
    }
  },
  { conjugated: true, weight: 10 },
)
