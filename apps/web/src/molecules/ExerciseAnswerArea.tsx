import { css, styled } from 'goober'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { type AnswerDiffResult, diffAnswer } from '../../../../src/exercises/answer-diff'
import type { Exercise, InputMode } from '../../../../src/exercises/exercises'
import type { AnswerResult } from '../../../../src/exercises/srs'
import { localizedOptions } from '../../../../src/localization.exercises'
import { normalizeForComparison } from '../../../../src/paradigms/tokens'
import { AnswerDiff } from '../atoms/AnswerDiff'
import { ScreenReaderOnly } from '../atoms/ScreenReaderOnly'
import { useI18n } from '../hooks/useI18n'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { ShortcutButton } from './ShortcutButton'

interface Props {
  exercise: Exercise
  forceReveal?: boolean
  onAnswer: (index: number, result: AnswerResult) => void
  promptId?: string
}

export function ExerciseAnswerArea({ exercise, forceReveal = false, onAnswer, promptId }: Props) {
  const { t } = useI18n()
  const [mode, setMode] = useState<InputMode>('multiple-choice')
  const [selected, setSelected] = useState<number | null>(null)
  const [typedResult, setTypedResult] = useState<'idle' | 'correct' | 'partial' | 'wrong'>('idle')
  const [diff, setDiff] = useState<AnswerDiffResult | null>(null)
  const [typedValue, setTypedValue] = useState('')
  const [speechResult, setSpeechResult] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const {
    supported: speechSupported,
    state: speechState,
    transcript,
    errorCode,
    start: startSpeech,
    reset: resetSpeech,
  } = useSpeechRecognition('ar')

  const isAnswered = selected !== null || typedResult !== 'idle' || speechResult !== 'idle'
  const reveal = isAnswered || forceReveal
  const hasTypedAnswer = typedValue.trim().length > 0
  const effectiveMode: InputMode =
    exercise.inputModes.includes(mode) && (mode !== 'speech' || speechSupported) ? mode : 'multiple-choice'
  const inputRef = useRef<HTMLInputElement>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new exercise must clear the previous answer before it paints, though the body never reads it
  useLayoutEffect(() => {
    setSelected(null)
    setTypedResult('idle')
    setDiff(null)
    setSpeechResult('idle')
    resetSpeech()
  }, [exercise, resetSpeech])

  useEffect(() => {
    if (effectiveMode === 'keyboard' && typeof inputRef.current?.focus === 'function') inputRef.current.focus()
  }, [effectiveMode])

  useEffect(() => {
    if (typedResult === 'idle') setTypedValue('')
  }, [typedResult])

  useEffect(() => {
    if (effectiveMode === 'speech' && speechState === 'idle' && !reveal) {
      startSpeech()
    }
  }, [effectiveMode, speechState, reveal, startSpeech])

  useEffect(() => {
    if (effectiveMode !== 'speech') return
    if (speechState !== 'result' || speechResult !== 'idle') return
    if (!transcript) return
    if (isSpokenAnswer(exercise, transcript)) {
      setSpeechResult('correct')
      onAnswer(exercise.answer, 'correct')
    } else {
      document.querySelector<HTMLElement>('[data-retry-button]')?.focus()
    }
  }, [effectiveMode, speechState, speechResult, transcript, exercise, onAnswer])

  const optionLabels = localizedOptions(t, exercise)
  const answerLabel = optionLabels[exercise.answer]
  const status = !reveal
    ? ''
    : selected === exercise.answer || typedResult === 'correct' || speechResult === 'correct'
      ? t('exercise.answer.correct')
      : typedResult === 'partial'
        ? t('exercise.answer.partial')
        : selected !== null || typedResult === 'wrong'
          ? t('exercise.answer.incorrect', { answer: answerLabel }, { keepDiacritics: true })
          : t('exercise.answer.skipped', { answer: answerLabel }, { keepDiacritics: true })

  return (
    <Wrapper role={promptId != null ? 'group' : undefined} aria-labelledby={promptId}>
      <ScreenReaderOnly role="status">{status}</ScreenReaderOnly>
      {effectiveMode === 'multiple-choice' ? (
        <OptionsGrid>
          {exercise.options.map((option, index) => {
            const optionLabel = optionLabels[index]
            const hasArabicScript = /[؀-ۿ]/.test(optionLabel)
            const isCorrect = index === exercise.answer
            const isSelected = index === selected
            const state = reveal ? (isCorrect ? 'correct' : isSelected ? 'wrong' : 'dim') : 'idle'
            return (
              <ShortcutButton
                size="large"
                key={option}
                className={OPTION_BUTTON_CLASS}
                shortcutKey={`${index + 1}`}
                showShortcut={!reveal}
                statusGlyph={reveal ? (isCorrect ? 'correct' : isSelected ? 'wrong' : undefined) : undefined}
                onClick={() => {
                  if (reveal) return
                  setSelected(index)
                  onAnswer(index, index === exercise.answer ? 'correct' : 'wrong')
                }}
                disabled={reveal}
                data-state={state}
                data-testid={isCorrect && reveal ? 'correct-option' : undefined}
                lang={hasArabicScript ? 'ar' : undefined}
                dir={hasArabicScript ? 'rtl' : undefined}
              >
                {optionLabel}
              </ShortcutButton>
            )
          })}
        </OptionsGrid>
      ) : effectiveMode === 'keyboard' ? (
        <TypingForm
          onSubmit={(e) => {
            e.preventDefault()
            if (!isAnswered && hasTypedAnswer) {
              const presented = exercise.options[exercise.answer]
              const solutions = /\p{Mn}/u.test(typedValue) ? (exercise.answerText ?? [presented]) : [presented]
              // Any correct form is accepted; a wrong answer is shown against the canonical one.
              const result =
                solutions.map((solution) => diffAnswer(typedValue, solution)).find((d) => d.outcome === 'correct') ??
                diffAnswer(typedValue, solutions[0])
              setDiff(result)
              setTypedResult(result.outcome)
              onAnswer(exercise.answer, result.outcome)
            }
          }}
        >
          <InputRow>
            {reveal && typedResult === 'wrong' && diff != null ? (
              <AnnotatedAnswer
                dir="rtl"
                lang="ar"
                role="textbox"
                aria-readonly="true"
                aria-labelledby={promptId}
                aria-invalid="true"
                data-state={typedResult}
                data-testid="typed-answer-diff"
              >
                <ScreenReaderOnly>{t('exercise.typing.youTyped')}</ScreenReaderOnly>
                <AnswerDiff segments={diff.typed} />
              </AnnotatedAnswer>
            ) : (
              <ArabicInput
                ref={inputRef}
                type="text"
                dir="rtl"
                lang="ar"
                value={typedValue}
                aria-labelledby={promptId}
                placeholder={t('exercise.typing.placeholder')}
                onInput={(e) => setTypedValue((e.target as HTMLInputElement).value)}
                onChange={(e) => setTypedValue((e.target as HTMLInputElement).value)}
                disabled={reveal}
                data-state={typedResult !== 'idle' ? typedResult : undefined}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
              />
            )}
            <ActionButton type="submit" aria-label={t('exercise.typing.submit')} disabled={reveal || !hasTypedAnswer}>
              ↵
            </ActionButton>
          </InputRow>
          {reveal && typedResult !== 'correct' && (
            <CorrectReveal dir="rtl" lang="ar" data-testid="correct-answer-reveal">
              {diff != null ? <AnswerDiff segments={diff.correct} /> : optionLabels[exercise.answer]}
            </CorrectReveal>
          )}
        </TypingForm>
      ) : (
        <>
          {!reveal && (
            <InputRow>
              {speechState === 'listening' && (
                <SpeechField value={t('exercise.toggle.listening')} readOnly tabIndex={-1} aria-live="assertive" />
              )}
              {speechState === 'result' && speechResult === 'idle' && !isSpokenAnswer(exercise, transcript) && (
                <SpeechField value={transcript} readOnly tabIndex={-1} data-state="error" dir="rtl" lang="ar" />
              )}
              {speechState === 'error' && (
                <SpeechField
                  value={
                    errorCode === 'no-speech' ? t('exercise.speech.error.noSpeech') : t('exercise.speech.error.generic')
                  }
                  readOnly
                  tabIndex={-1}
                  data-state="error"
                />
              )}
              <ActionButton
                data-retry-button
                type="button"
                aria-label={t('exercise.speech.retry')}
                disabled={speechState === 'listening'}
                onClick={startSpeech}
              >
                ↺
              </ActionButton>
            </InputRow>
          )}
          {speechResult === 'correct' && (
            <CorrectReveal dir="rtl" lang="ar" data-testid="correct-answer-reveal">
              {transcript}
            </CorrectReveal>
          )}
          {reveal && speechState === 'idle' && (
            <CorrectReveal dir="rtl" lang="ar" data-testid="correct-answer-reveal">
              {exercise.options[exercise.answer]}
            </CorrectReveal>
          )}
        </>
      )}

      {!reveal && exercise.inputModes.includes('keyboard') && effectiveMode !== 'keyboard' && (
        <ShortcutButton
          shortcutKey="t"
          showShortcut
          onClick={() => {
            resetSpeech()
            setMode('keyboard')
          }}
          variant="secondary"
        >
          {t('exercise.toggle.type')}
        </ShortcutButton>
      )}

      {!reveal && exercise.inputModes.includes('speech') && speechSupported && effectiveMode !== 'speech' && (
        <ShortcutButton
          shortcutKey="v"
          showShortcut
          badgeLabel={t('badge.beta')}
          onClick={() => setMode('speech')}
          variant="secondary"
        >
          {t('exercise.toggle.speak')}
        </ShortcutButton>
      )}

      {!reveal && effectiveMode !== 'multiple-choice' && (
        <ShortcutButton
          shortcutKey="c"
          showShortcut
          onClick={() => {
            resetSpeech()
            setMode('multiple-choice')
          }}
          variant="secondary"
        >
          {t('exercise.toggle.options')}
        </ShortcutButton>
      )}
    </Wrapper>
  )
}

function isSpokenAnswer(exercise: Exercise, transcript: string): boolean {
  return [exercise.options[exercise.answer], ...(exercise.answerText ?? [])].some((answer) =>
    normalizedCompare(transcript, answer),
  )
}

function normalizedCompare(a: string, b: string): boolean {
  return normalizeForComparison(a) === normalizeForComparison(b)
}

// ─── Styled components ────────────────────────────────────────────────────────

const Wrapper = styled('div')`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`

const OptionsGrid = styled('div')`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  width: 100%;
`

const TypingForm = styled('form')`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
`

const InputRow = styled('div')`
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  width: 100%;
`

const ANSWER_FIELD_BOX = `
  padding: 0.9rem 1rem;
  border-radius: var(--radius);
  border: 1px solid transparent;
  font-size: 1.2rem;
  line-height: 1.5;
  font-family: 'Noto Sans Arabic', sans-serif;
  text-align: center;
  box-sizing: border-box;
`

const ArabicInput = styled('input')`
  ${ANSWER_FIELD_BOX}
  flex: 1;
  min-width: 0;
  border-color: var(--color-border-input);
  background: var(--color-bg-input);
  color: var(--color-text-primary);
  direction: rtl;
  transition: background 120ms ease, border-color 120ms ease, box-shadow 120ms ease;

  &::placeholder {
    direction: inherit;
    text-align: inherit;
    color: var(--color-text-muted);
    font-family: inherit;
  }

  &:hover:not(:disabled) {
    background: var(--color-bg-surface);
    border-color: var(--color-border-input);
  }

  &:focus {
    outline: 3px solid var(--color-focus-outline);
    border-color: var(--color-accent);
  }

  &[data-state='correct'] {
    background: var(--color-success-bg);
    border-color: var(--color-success-border);
    color: var(--color-success-text);
  }

  &[data-state='wrong'] {
    background: var(--color-error-bg);
    border-color: var(--color-error-border);
    color: var(--color-error-text);
  }

  &[data-state='partial'] {
    background: var(--color-warning-bg);
    border-color: var(--color-warning-border);
    color: var(--color-warning-text);
  }

  &:disabled {
    cursor: default;
  }
`

const ActionButton = styled('button')`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 3.25rem;
  padding: 0.85rem 0.75rem;
  border-radius: var(--radius);
  border: 1px solid var(--color-text-tertiary);
  background: var(--color-text-tertiary);
  color: var(--color-bg-surface);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background 180ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);

  &:enabled:hover {
    background: var(--color-bg-button-primary-hover);
    border-color: var(--color-bg-button-primary-hover);
    color: var(--color-bg-surface);
  }

  &:focus-visible {
    outline: 3px solid var(--color-focus-outline);
    outline-offset: 2px;
    border-color: var(--color-accent);
  }

  &:disabled {
    cursor: default;
    color: var(--color-text-muted);
    background: var(--color-bg-surface-secondary);
    border-color: var(--color-border);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

const CorrectReveal = styled('p')`
  ${ANSWER_FIELD_BOX}
  margin: 0;
  width: 100%;
  background: var(--color-success-bg);
  border-color: var(--color-success-border);
  color: var(--color-success-text);
`

const AnnotatedAnswer = styled('div')`
  ${ANSWER_FIELD_BOX}
  flex: 1;
  min-width: 0;
  direction: rtl;
  background: var(--color-error-bg);
  border-color: var(--color-error-border);
  color: var(--color-error-text);
`

const SpeechField = styled('input')`
  flex: 1;
  min-width: 0;
  padding: 0.9rem 1rem;
  border-radius: var(--radius);
  border: 1px solid var(--color-accent);
  background: var(--color-bg-input);
  color: var(--color-text-muted);
  font-size: 1.2rem;
  font-family: 'Noto Sans Arabic', sans-serif;
  text-align: center;
  box-sizing: border-box;
  pointer-events: none;

  &[data-state='error'] {
    border-color: var(--color-error-border);
    background: var(--color-error-bg);
    color: var(--color-error-text);
  }
`

const OPTION_BUTTON_CLASS = css`
  @keyframes option-correct {
    0%   { transform: scale(1); }
    45%  { transform: scale(1.04); }
    100% { transform: scale(1); }
  }

  @keyframes option-wrong {
    0%   { transform: translateX(0); }
    20%  { transform: translateX(-6px); }
    40%  { transform: translateX(5px); }
    60%  { transform: translateX(-4px); }
    80%  { transform: translateX(3px); }
    100% { transform: translateX(0); }
  }

  &[data-state='correct'] {
    background: var(--color-success-bg);
    border-color: var(--color-success-border);
    color: var(--color-success-text);
    animation: option-correct 300ms cubic-bezier(0.25, 1, 0.5, 1) forwards;
  }

  &[data-state='wrong'] {
    background: var(--color-error-bg);
    border-color: var(--color-error-border);
    color: var(--color-error-text);
    animation: option-wrong 350ms cubic-bezier(0.25, 1, 0.5, 1) forwards;
  }

  &[data-state='dim'] {
    opacity: 0.4;
  }

  @media (prefers-reduced-motion: reduce) {
    &[data-state='correct'],
    &[data-state='wrong'] {
      animation: none;
    }
  }
`
