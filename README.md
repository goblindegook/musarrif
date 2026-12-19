<p align="center">
  <a href="https://musarrif.com"><img src="assets/icon.png" alt="Muṣarrif" width="128" height="128"></a>
</p>

# Muṣarrif

[Muṣarrif](https://musarrif.com) is an interactive Arabic verb conjugator and
drill tool. It helps learners search roots, inspect full paradigms, and practice
recognition across forms, tenses, pronouns, and nominal derivations.

Muṣarrif is a Progressive Web Application designed for fast lookup on desktop
and mobile that is lightweight and works offline.

## What It Is

- A reference-first Arabic verb conjugation app covering 6292 verbs across triliteral Forms I–X and quadriliteral Forms Iq–IVq.
- A progressive testing environment for paradigm recognition.
- Offline-capable, with camera-based optical transfer to move your data (favourites, progress) between devices without a server.

## What It Is Not

- Not a full Arabic course or grammar textbook.
- Not a dictionary or automatic translator.
- Not a conversational tutor or chat assistant.
- Not a corpus-backed frequency trainer.

## Who It Is For

- Independent Arabic learners who need quick, reliable conjugation lookup.
- Students following a textbook/class who want fast pattern verification.
- Teachers and tutors who need a compact paradigm reference during instruction.

## Accuracy

Every conjugation is checked against [Wiktionary](https://en.wiktionary.org/) first and [ElixirFM](https://quest.ms.mff.cuni.cz/cgi-bin/elixir/index.fcgi) second.

Running the ElixirFM comparison across the full 6292-verb dataset (`npm run debug:elixirfm`) currently scores **99.91% agreement**, excluding the conjugations ElixirFM has no equivalent for. Where Muṣarrif lists more than one form for a cell, the cell agrees when any of them matches.

1165 verbs cannot be compared at all, and another 33 disagree with ElixirFM somewhere in their paradigm. Every discrepancy falls into one of the categories below. Every category has been adjudicated against Wiktionary, and none is a Muṣarrif error. `w'y-1` disagrees in two ways and is listed under both categories, so the rows do not sum to 33.

| Discrepancy                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Verbs |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| **Not in ElixirFM.** ElixirFM has no entry for the Muṣarrif verb, so the whole paradigm is skipped. For 179 of them ElixirFM holds a Form I with a different vowel pattern on the same root, which is a different verb: حَبَط for Muṣarrif's حَبِطَ, كَبَر for كَبُرَ, أَحسِبُ for أَحْسَبُ, مَسَستُ for مَسِسْتُ. Where only the imperfect or a suffixed past vowel differs, Wiktionary records the Muṣarrif vowelling; for `bky-1` Wiktionary and Reverso record only Muṣarrif's _a-i_ imperfect (يَبْكِي, تَبْكُونَ) against ElixirFM's _a-a_ (يَبكَى, تَبكَونَ). ElixirFM answers `'hl-1` with a server error, so it is skipped too. | 1165  |
| <details><summary>**Prothetic imperative vowel on weak initials.** After the prothetic alif, Muṣarrif merges a vowelless weak first radical into the matching long vowel — اِيدَدْنَ for وَدَّ, اِيجَلْ for وَجِلَ, اُوسُرْ for يَسُرَ — where ElixirFM keeps the radical (اِودَد, اِوجَل, اُيسُر). Wiktionary writes the merged forms.</summary>`wHl-1`, `wbr-1`, `wdd-1`, `whl-1`, `whm-1`, `wjE-1`, `wjl-1`, `wlE-1`, `wsn-1`, `wsx-1`, `wxm-1`, `ysr-1`</details>                                                                                                                                                         | 12    |
| <details><summary>**Hamza seat.** Carrier choice, not vocalisation: ElixirFM writes تَبُوؤَانِ, أُوؤَدُ, رُوؤُوا and أَإِ where Muṣarrif lists تَبُوءَانِ, أُوءَدُ, رُوءُوا beside رُوئُوا, and أَئِ beside أَءِ. Every spelling Muṣarrif lists is one Wiktionary gives.</summary>`Dw'-1`, `bw'-1`, `mw'-1`, `n'y-4`, `nw'-1`, `r'y-3`, `r'y-6`, `sw'-1`, `w'd-1`, `w'y-1`, `y's-1`</details>                                                                                                                                                                                                                                  | 11    |
| <details><summary>**Form I passive of assimilated verbs.** ElixirFM drops the stem wāw (يُعَى) where the passive retains it (يُوعَى).</summary>`w'y-1`, `wEy-1`, `wfy-1`, `wly-1`, `wny-1`, `wqy-1`</details>                                                                                                                                                                                                                                                                                                                                                                                            | 6     |
| <details><summary>**Geminate wāw spelling.** Where a vowelless first-radical hamza turns into a wāw of prolongation before a radical wāw, Muṣarrif writes the pair out (أُووِي, أُووَى), ElixirFM collapses it to one wāw with shadda (أُوِّي, أُوَّى). Wiktionary and Reverso both write the pair.</summary>`'wy-1`, `'wy-4`</details>                                                                                                                                                                                                                                                                        | 2     |
| <details><summary>**Contracted imperative of أَمَرَ.** مُرْ vs. ElixirFM's اُؤمُر. Both attested.</summary>`'mr-1`</details>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 1     |
| <details><summary>**Quadriliteral passive with a yāʾ second radical.** The yāʾ becomes a wāw after the passive ḍamma — سُوْطِرَ for سَيْطَرَ — where ElixirFM keeps it: سُيطِرَ. Wiktionary and Reverso both write the wāw.</summary>`syTr-1`</details>                                                                                                                                                                                                                                                                                                                                                         | 1     |
| <details><summary>**Doubled yāʾ in the masculine plural past.** When the second and third radicals both surface as yāʾ (حَيِيَ), Muṣarrif follows Wiktionary and writes the masculine plural with a shadda, حَيُّوا, where ElixirFM writes حَيُوا.</summary>`Hyw-1`</details>                                                                                                                                                                                                                                                                                                                                | 1     |

ElixirFM also omits sukūns entirely; the comparison normalises them away before matching, so they never surface as mismatches.

## Comparison with Other Systems

| Project                                                                                           | Years        | Vocabulary bias                                                                      | Lemmas                               | Nominal derivation | Lexical unit     | Theoretical basis                                                | Algorithms                                                                                       | Precision                                | Analysis mode                                          | Distinguishing features                                                                                                                     | License                                        |
| ------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------ | ------------------------------------ | ------------------ | ---------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| [Xerox Arabic Morphological Analyzer](https://aclanthology.org/C96-1017/)                         | 1996–2001    | Classical and MSA                                                                    | 4,930 roots, about 400 patterns      | No                 | Root and pattern | Two-level morphology (Koskenniemi 1983)                          | Finite-state transducers, 66 phonotactic rules                                                   | Not reported                             | Yes                                                    | Separate root, pattern and affix lexicons compiled into one transducer                                                                      | Proprietary                                    |
| [Buckwalter Arabic Morphological Analyzer (BAMA, SAMA)](https://catalog.ldc.upenn.edu/LDC2002L49) | 2002         | Classical and MSA, about 25% obsolete                                                | 40,654 (79,318 stems)                | No                 | Stem             | None, practical engineering                                      | Prefix, stem and suffix lookup checked against compatibility tables                              | About 99.25%                             | Yes                                                    | The reference analyser for Arabic NLP                                                                                                       | GPL 2 (BAMA 1.0), LDC licence (BAMA 2.0, SAMA) |
| [ElixirFM](https://github.com/otakar-smrz/elixir-fm)                                              | 2007         | Buckwalter lexicon, extended                                                         | 9,009                                | Paradigm-based     | Lexeme           | Functional Morphology (Forsberg)                                 | Paradigm functions over invariant root consonants: 3 verbal stems, 5 nominal ending types        | Gold standard for the Jabalín evaluation | Yes                                                    | Four modes (analyse, inflect, derive, look up); morphology layer of the Prague Arabic Dependency Treebank                                   | GPL                                            |
| [AraComLex](https://sourceforge.net/projects/aracomlex/)                                          | 2011         | Contemporary MSA only                                                                | 7,454 (1,529 verbs)                  | No                 | Lemma            | Corpus-driven finite-state morphology                            | Lemma transducer, 34 verbal patterns, 130 alteration rules, machine-learned lexical acquisition  | High, self-reported                      | Yes                                                    | Filters out obsolete vocabulary using a contemporary corpus                                                                                 | GPL 3                                          |
| [CAVE](https://cjki.org/arabic/cave/cave.htm)                                                     | 2012–present | Contemporary MSA, for learners                                                       | About 1,700 verbs                    | Not documented     | Verb             | Not documented                                                   | Not documented                                                                                   | Not reported                             | Yes, any inflected form of a listed verb               | A paid learner app: audio and an English gloss for every form, romanisation marking stress, a testing mode                                  | Proprietary                                    |
| [Jabalín](https://arxiv.org/abs/1406.7483)                                                        | 2014         | Classical, many archaic entries                                                      | 15,452                               | No                 | Lemma            | Prosodic weight (al-Khalīl)                                      | 24 verbal patterns reduced to 2 templates, 63 rewrite rules                                      | 99.52% against ElixirFM                  | No                                                     | One template algorithm for triliteral and quadriliteral roots                                                                               | GPL 3                                          |
| [ACON](http://acon.baykal.be/aconapp.php)                                                         | 2014–2017    | Any triliteral root; Form I vowels suggested from Lane's Lexicon (about 4,000 roots) | None, conjugates any triliteral root | Not documented     | Root and form    | Not documented                                                   | Not documented                                                                                   | Not reported                             | No                                                     | A paid learner app: Forms I to X, active and passive, every mood, audio, transliteration, a confidence score on the suggested Form I vowels | Proprietary                                    |
| [Qutrub](https://github.com/linuxscout/qutrub)                                                    | 2009–present | Any root                                                                             | None, conjugates any root            | From present stems | Root and form    | None, practical engineering                                      | Stem table computed once per verb, then normalised after assembly                                | Not reported                             | No                                                     | Conjugation tables in several output formats; used by the Qalsadi analyser                                                                  | GPL                                            |
| [Muṣarrif](https://musarrif.com)                                                                  | 2026–present | Contemporary MSA, chosen for learners                                                | 6,292 verbs, plus any root           | From present stems | Root and form    | None, practical engineering; root type inferred from its letters | Per-form derivation over typed morphemes, then three normalisation passes (hamza, madda, shadda) | 99.91% against ElixirFM                  | Yes, for forms of dataset verbs, listing every reading | A learner app: spaced-repetition drills, explanations, speech, four interface languages                                                     | GPL 3                                          |

## Setup

The repository is an npm workspace: `apps/web` (the PWA and desktop shell, `musarrif-web`) and `apps/mobile` (the Expo app, `musarrif-mobile`), both consuming the shared code in `src/`. Run every command from the repository root.

Install dependencies:

```bash
npm install
```

Start the web development server:

```bash
npm run web:dev
```

Build the production web bundle (typecheck, Vite build, then static verb page prerender) into `apps/web/dist`:

```bash
npm run web:build
```

## Desktop Target (Tauri 2)

The web app also builds as a desktop app via Tauri 2.0 (`apps/web/src-tauri`).

Run in desktop dev mode:

```bash
npm run desktop:dev
```

Build desktop bundles:

```bash
npm run desktop:build
```

## Mobile Target (Expo)

Start Metro for the iOS app:

```bash
npm run mobile:start
```

Run it in the iOS simulator:

```bash
npm run mobile:ios
```

## Quality Commands

Run the shared and web tests (single pass, no watch):

```bash
npm test -- --no-watch
```

Run the web tests alone, then the web typecheck, the mobile tests and the mobile typecheck:

```bash
npm run web:test -- --run
npm run web:typecheck
npm run mobile:test
npm run mobile:typecheck
```

Coverage and mutation:

```bash
npm run test:coverage
npm run test:mutation
```

Lint, dependency boundaries and formatting:

```bash
npm run check:lint
npm run check:boundaries
npm run format
```

Full CI gate (lint, boundaries, shared and web tests, typechecks, mobile tests, bundle):

```bash
npm run check:all
```

## Test Generators

Generate a paradigm test file at `src/paradigms/verbs/<slug>.test.ts`:

```bash
npm run add:tests -- elixirfm ktb-1
npm run add:tests -- reverso ktb-1
npm run add:tests -- wiktionary ktb-1
npm run add:tests -- qutrub ktb-1
```

`add:tests` takes a source (`elixirfm`, `reverso`, `wiktionary`, or `qutrub`) and a slug, resolves the slug to a verb/lemma/root, and fetches paradigms from that source.

Form I verbs accept an optional vowel pattern (`a-a`, `a-i`, `a-u`, `i-a`, …) as a third argument, which disambiguates roots with more than one Form I conjugation:

```bash
npm run add:tests -- wiktionary qdr-1 a-u
```

ElixirFM responses are cached under `.caches/elixirfm/` so repeat runs (including `debug:elixirfm`) don't re-fetch unchanged lookups.

Usage notes:

- Slug format is `<root>-<form>` (example: `ktb-1`)
- If the slug contains an apostrophe, quote it in the shell (example: `npm run add:tests -- wiktionary "qr'-1"`)

## Analysis Commands

Compare conjugations against ElixirFM (optionally `--sample N` verbs or one `--root ktb`):

```bash
npm run debug:elixirfm
```

Rank verbs by frequency into `src/data/verb-frequency.json` (needs the lemma counts from `scripts/frequency.py`, see [Acknowledgements](#acknowledgements)):

```bash
uv run scripts/frequency.py <path-to-MSA_freq_lists.tsv>
npm run frequency
```

## Verb Adding Utility

Write a `src/data/roots.json` row from a lexical source (`wiktionary`, `elixirfm`, `qutrub` or `reverso`), with the same slug and optional Form I vowel pattern as `add:tests`:

```bash
npm run add:verb -- wiktionary ktb-1
npm run add:verb -- wiktionary qdr-1 a-u
```

This writes no locale entries. Add `verbs` and `roots` translations to `en`, `it` and `pt`, and `roots` to `ar`, in `src/locales/*.verbs.json` by hand. `npm run glosses -- --missing` lists what is still untranslated, and `npm run glosses -- <root> [form]` fetches candidate glosses.

For a verb no source covers, use the interactive wizard, which edits `src/data/roots.json` and the `en`, `it` and `pt` verb locale files:

```bash
npm run add:verb:wizard
```

The wizard guides you through:

- Root and form selection (`I` to `X` for triliteral roots, `Iq` to `IVq` for quadriliteral roots)
- Form I vowel pattern
- Passive voice support (`full`, `impersonal`, `none`)
- Masdar pattern selection
- Root glosses (EN/IT/PT)
- Verb translations (EN/IT/PT)

It then shows a summary and writes sorted JSON updates.

### Data Expectations

Before adding verbs, verify from lexical sources:

- Root
- Form
- Present vowel pattern (for Form I)
- Masdar pattern(s)
- Passive voice support

Keep locale updates atomic with verb entry changes.

## Contributing

Contributions are welcome, especially for:

- Incorrect or incomplete conjugation behavior
- Missing verb entries and lexical metadata
- Exercise quality and distractor quality improvements
- Localization improvements (English, Italian, Portuguese or Arabic copy)
- Accessibility and mobile usability fixes

### Contribution Workflow

1. Open an issue describing the bug or change (or use the [incorrect conjugation form](https://github.com/goblindegook/musarrif/issues/new?template=incorrect-conjugation.yml))
2. Create a focused branch
3. Implement the smallest change needed, remembering to add or update tests
4. Run `npm run check:all` locally before opening a PR
5. Include lexical sources whenever changing verb data or grammar expectations

## Reporting Incorrect Conjugations

Use the GitHub [incorrect conjugation issue form](https://github.com/goblindegook/musarrif/issues/new?template=incorrect-conjugation.yml). Include verb details, expected output, and source references.

## Acknowledgements

Verb frequency ranking uses the [CAMeL Arabic Frequency Lists](https://github.com/CAMeL-Lab/Camel_Arabic_Frequency_Lists) by CAMeL Lab, NYU Abu Dhabi, licensed CC BY-SA 4.0. Lemmatization is performed offline with [CAMeL Tools](https://github.com/CAMeL-Lab/camel_tools) (MIT license, data GPL v2).

## License

This project is licensed under the GNU General Public License v3.0.
See [LICENSE](LICENSE).
