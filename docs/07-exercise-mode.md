## Exercise Mode

**Interface** (`src/exercises/exercises.ts`):

```typescript
type InputMode = 'multiple-choice' | 'keyboard' | 'speech'

// Shared fields plus the fields of one kind, e.g. { kind: 'conjugation'; tense; pronoun; withVoice }
// or { kind: 'rootFormVerb'; form }. Kinds with no prompt parameters carry no extra fields.
type Exercise = {
  word: string
  spokenWord: string
  options: readonly string[]
  answer: number
  answerText?: string
  cardKey: string
  dimensions: readonly DimensionKey[]
  explanation?: ExplanationLayers | null
  inputModes: readonly InputMode[]
} & ExerciseFieldsByKind[kind]
```

Exercises carry typed data, never translation keys. `localizedPrompt`, `localizedOptions` and `localizedUnlock` in `src/localization.exercises.ts` turn them into text.

**Exercise kinds**: `conjugation`, `conjugationVerb`, `masdarForm`, `masdarRoot`, `masdarVerb`, `participleForm`, `participleRoot`, `participleVerb`, `verbParticiple`, `verbForm`, `verbMasdar`, `verbPronoun`, `verbRoot`, `rootFormVerb`, `verbTense`.

**Generator pattern**: Each kind has a generator and a matching test under `src/exercises/generators/production/` or `src/exercises/generators/recognition/`, according to its card type.

**Adaptive dimensions** (`src/exercises/dimensions.ts`):

- `tenses` (0–4): unlocks active past → full passive set
- `pronouns` (0–3): `3ms` → full inventory
- `forms` (0–9): form I → all ten forms
- `rootTypes` (0–5): sound → doubled → assimilated → hollow → defective → hamzated
- `nominals` (0–2): none → participles → masdar

Exercise prompts render with partial diacritics by default. Generators work with fully vocalised words: `defineExercise` derives `word` from `spokenWord` (`rootFormVerb` supplies its own), and `randomizeOptions` and `readingsOf` strip what they receive. Generators call `exerciseDiacritics` only to compare words, or to display options they build without `randomizeOptions`. Diacritics are not stored in the exercise dimension profile and answers do not promote or announce diacritics changes.

`recordDimensionAnswer` tracks rolling windows; `promoteDimensions` promotes via an accuracy threshold; `enforcePrerequisites` blocks invalid profiles. Levels never go down: spaced repetition brings back the cards the learner gets wrong, so unlocked content stays unlocked.

**SRS and persistence**:

- `nextExercise(profile, srsStore, session, focus)` prioritizes due cards filtered by unlocked dimensions; the focus applies to due cards and to new ones
- Card identity: `cardKey` is `type:category:rootType:form[:tense:pronoun]`. The card type is `production` or `recognition`; the morphological category is `verb`, `masdar` or `participle` (active and passive share one card); tense and pronoun appear only on conjugated verb cards (`recognition:verb:sound:1:active.past:3ms`, `production:verb:sound:1` for root-form-verb, `recognition:masdar:sound:1`). Every exercise that tests the same skill on the same card shares it. Each exercise passes its card type as `defineExercise`'s first argument and `conjugated` in its config, its category follows from its kind, and it returns a `card` (root and form, plus tense and pronoun when conjugated) that `defineExercise` turns into the `cardKey`
- SRS state: `conjugator:srs`; daily stats: `conjugator:exercise:daily`; dimension state: `conjugator:dimensions`
- Streak goal: 10 correct/day

**Input modes** (`ExerciseAnswerArea`): Each exercise declares which input modes it supports via `inputModes`. The answer area renders the appropriate UI:

- `multiple-choice` — grid of `ShortcutButton` options (always available)
- `keyboard` — Arabic text input with inline submit; correct answer revealed on wrong
- `speech` — Web Speech API recognition via `useSpeechRecognition('ar')`; auto-starts on mode entry; correct spoken answer auto-submits without explicit confirmation; wrong answer shows transcript and retry button; mode only offered when `supported === true`

Keyboard shortcut `t` switches to typing, `v` to speech, `c` back to multiple-choice. Mode persists across exercises until the user switches.

**Component pattern**: `ExerciseMode` accepts `generateExercise` prop (defaults to `nextExercise`) for test injection. Preserve when adding exercise types.

**Annotation/Explanation system**: Morpheme-level annotation (prefix, stem, suffix w/ grammatical roles) + explanation generation for conjugations + nominals. Used in `ConjugationInsights.tsx`, `FormInsights.tsx`, `NominalInsights.tsx`, `RootInsights.tsx`.
