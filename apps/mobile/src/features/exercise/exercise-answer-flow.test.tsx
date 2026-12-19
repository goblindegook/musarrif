import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { Exercise } from '../../../../../src/exercises/exercises'
import { ExerciseSession } from './ExerciseSession'
import { sessionProps } from './exercise-session-props.ts'

const answerField = () => screen.getByPlaceholderText('Type your answer')

jest.mock('../../theme/tokens', () => require('./mock-theme-tokens').themeTokensMock)

const exercise: Exercise<'conjugation'> = {
  kind: 'conjugation',
  word: 'يَكْتُبُ',
  spokenWord: 'يَكْتُبُ',
  tense: 'active.present.indicative',
  pronoun: '3ms',
  withVoice: false,
  options: ['يَكْتُبُ', 'كَتَبَ', 'يَكْتَبُ', 'كُتِبَ'],
  answer: 0,
  answerText: ['يَكْتُبُ'],
  cardKey: 'production:verb:sound:1:active.present.indicative:3ms',
  dimensions: ['tenses', 'pronouns'],
  inputModes: ['multiple-choice', 'keyboard', 'speech'],
}

describe('exercise answer flow', () => {
  test('reveals the shared grammar explanation after an answer', async () => {
    const explainedExercise: Exercise<'conjugation'> = {
      ...exercise,
      explanation: {
        category: 'verb',
        arabic: 'كَتَبَ',
        paradigmRoots: ['ك', 'ت', 'ب'],
        paradigmForm: 1,
        form: '1-action',
        pastForm: 'كَتَبَ',
        tense: 'active.past',
        pronoun: '3ms',
      },
    }
    await render(<ExerciseSession {...sessionProps({ exercise: explainedExercise })} />)

    expect(screen.queryByText(/A fatḥa in the past usually means/)).toBeNull()
    await fireEvent.press(screen.getByRole('radio', { name: explainedExercise.options[1] }))
    expect(screen.getByText(/A fatḥa in the past usually means/)).toBeTruthy()
  })

  test('accepts an Arabic keyboard answer and shows the shared answer diff', async () => {
    const onPersistAnswer = jest.fn()
    await render(<ExerciseSession {...sessionProps({ exercise, onPersistAnswer })} />)

    await fireEvent.press(screen.getByTestId('mode-keyboard'))
    await fireEvent.changeText(answerField(), 'يَكْتُبُ')
    await fireEvent.press(screen.getByTestId('submit-answer'))

    expect(screen.getByText('Correct · Next')).toBeTruthy()
    expect(onPersistAnswer).toHaveBeenCalledWith(
      expect.objectContaining({ cardKey: exercise.cardKey, result: 'correct', answer: 'يَكْتُبُ' }),
    )
  })

  test('accepts a typed written-out doubled jussive', async () => {
    const onPersistAnswer = jest.fn()
    const doubled: Exercise<'conjugation'> = {
      ...exercise,
      word: 'يَمُدَّ',
      spokenWord: 'يَمُدَّ',
      tense: 'active.present.jussive',
      options: ['يَمُدَّ', 'يَمُدُّ', 'تَمُدَّ', 'يَمُدَّا'],
      answerText: ['يَمُدَّ', 'يَمُدِّ', 'يَمْدُدْ'],
    }
    await render(<ExerciseSession {...sessionProps({ exercise: doubled, onPersistAnswer })} />)

    await fireEvent.press(screen.getByTestId('mode-keyboard'))
    await fireEvent.changeText(answerField(), 'يَمْدُدْ')
    await fireEvent.press(screen.getByTestId('submit-answer'))

    expect(onPersistAnswer).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', answer: 'يَمْدُدْ' }))
  })

  test('choosing to type focuses the answer field so the keyboard opens', async () => {
    await render(<ExerciseSession {...sessionProps({ exercise })} />)

    await fireEvent.press(screen.getByTestId('mode-keyboard'))

    expect(answerField()).toHaveProp('autoFocus', true)
  })

  test('marks wrong Arabic letters in the diff and reveals the answer before continuing', async () => {
    const onPersistAnswer = jest.fn()
    const onNext = jest.fn()
    await render(<ExerciseSession {...sessionProps({ exercise, onNext, onPersistAnswer })} />)

    await fireEvent.press(screen.getByTestId('mode-keyboard'))
    await fireEvent.changeText(answerField(), 'يَفْعَلُ')
    await fireEvent.press(screen.getByTestId('submit-answer'))

    expect(screen.getByText('Incorrect · Next')).toBeTruthy()
    expect(screen.getByTestId('typed-answer-diff')).toBeTruthy()
    expect(screen.getAllByText('يَكْتُبُ').length).toBeGreaterThan(0)
    expect(onPersistAnswer).toHaveBeenCalledWith(expect.objectContaining({ result: 'wrong' }))

    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
    await fireEvent.press(screen.getByTestId('exercise-next'))
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(onPersistAnswer).toHaveBeenCalledTimes(1)
  })

  test('wrong multiple-choice answers can continue without retrying', async () => {
    const onNext = jest.fn()
    await render(<ExerciseSession {...sessionProps({ exercise, onNext })} />)

    await fireEvent.press(screen.getByRole('radio', { name: exercise.options[1] }))
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
    await fireEvent.press(screen.getByTestId('exercise-next'))

    expect(onNext).toHaveBeenCalledTimes(1)
  })

  test('a correct answer keeps feedback and explanation visible until Next is tapped', async () => {
    jest.useFakeTimers()
    const onNext = jest.fn()
    const explainedExercise: Exercise<'conjugation'> = {
      ...exercise,
      explanation: {
        category: 'verb',
        arabic: 'كَتَبَ',
        paradigmRoots: ['ك', 'ت', 'ب'],
        paradigmForm: 1,
        form: '1-action',
        pastForm: 'كَتَبَ',
        tense: 'active.past',
        pronoun: '3ms',
      },
    }
    await render(<ExerciseSession {...sessionProps({ exercise: explainedExercise, onNext })} />)

    await fireEvent.press(screen.getByRole('radio', { name: exercise.options[exercise.answer] }))
    expect(screen.getByText('Correct · Next')).toBeTruthy()
    expect(screen.getByLabelText('Answer explanation')).toBeTruthy()
    expect(onNext).not.toHaveBeenCalled()

    await act(() => jest.advanceTimersByTime(2000))
    expect(onNext).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Answer explanation')).toBeTruthy()
    await fireEvent.press(screen.getByTestId('exercise-next'))
    expect(onNext).toHaveBeenCalledTimes(1)
    jest.useRealTimers()
  })

  test('locks the input mode once an answer has been given', async () => {
    await render(<ExerciseSession {...sessionProps({ exercise })} />)

    await fireEvent.press(screen.getByRole('radio', { name: exercise.options[1] }))
    expect(screen.queryByTestId('mode-keyboard')).toBeNull()
  })

  test('a new question with the same review card starts unanswered after Next', async () => {
    const onNext = jest.fn()
    const onPersistAnswer = jest.fn()
    const { rerender } = await render(<ExerciseSession {...sessionProps({ exercise, onNext, onPersistAnswer })} />)

    await fireEvent.press(screen.getByRole('radio', { name: exercise.options[1] }))
    await fireEvent.press(screen.getByTestId('exercise-next'))
    expect(onNext).toHaveBeenCalledTimes(1)

    const nextQuestion = {
      ...exercise,
      word: 'كَتَبَ',
      options: ['كَتَبَ', 'يَكْتُبُ', 'كُتِبَ', 'يَكْتَبُ'],
      answer: 0,
      answerText: ['كَتَبَ'],
    }
    await rerender(<ExerciseSession {...sessionProps({ exercise: nextQuestion, onNext, onPersistAnswer })} />)

    expect(screen.queryByTestId('exercise-next')).toBeNull()
    expect(screen.getByRole('radio', { name: 'كَتَبَ' })).toBeEnabled()
    await fireEvent.press(screen.getByRole('radio', { name: 'كَتَبَ' }))
    expect(onPersistAnswer).toHaveBeenCalledTimes(2)
  })

  test('Skip records a pass, reveals the correct answer and explanation, then offers Next', async () => {
    const onPersistAnswer = jest.fn()
    const explainedExercise: Exercise<'conjugation'> = {
      ...exercise,
      explanation: {
        category: 'verb',
        arabic: 'كَتَبَ',
        paradigmRoots: ['ك', 'ت', 'ب'],
        paradigmForm: 1,
        form: '1-action',
        pastForm: 'كَتَبَ',
        tense: 'active.past',
        pronoun: '3ms',
      },
    }
    await render(
      <ExerciseSession {...sessionProps({ exercise: explainedExercise, onNext: jest.fn(), onPersistAnswer })} />,
    )

    await fireEvent.press(screen.getByTestId('skip-question'))

    expect(onPersistAnswer).toHaveBeenCalledWith(expect.objectContaining({ cardKey: exercise.cardKey, result: 'pass' }))
    expect(screen.getByText('Skipped · Next')).toBeTruthy()
    expect(screen.getByLabelText('Correct answer')).toBeTruthy()
    expect(screen.getByLabelText('Answer explanation')).toBeTruthy()
    expect(screen.queryByTestId('skip-question')).toBeNull()
    expect(screen.getByTestId('exercise-next')).toBeTruthy()
  })

  test('uses the injected locale translator for controls and answer feedback', async () => {
    const translate = (key: string) =>
      ({
        'exercise.answer.correct': 'Risposta corretta',
        'exercise.next': 'Avanti',
        'exercise.toggle.type': 'Scrivi',
        'exercise.typing.placeholder': 'Type your answer',
        'exercise.typing.submit': 'Submit answer',
      })[key] ?? key
    await render(<ExerciseSession {...sessionProps({ exercise, translate })} />)

    await fireEvent.press(screen.getByTestId('mode-keyboard'))
    await fireEvent.changeText(answerField(), 'يَكْتُبُ')
    await fireEvent.press(screen.getByTestId('submit-answer'))
    expect(screen.getByText('Risposta corretta · Avanti')).toBeTruthy()
  })

  test('shows translated tense names as verb tense options', async () => {
    const tenseExercise: Exercise<'verbTense'> = {
      kind: 'verbTense',
      word: 'يَكْتُبُ',
      spokenWord: 'يَكْتُبُ',
      tenses: ['active.past', 'active.present.indicative'],
      withVoice: false,
      options: ['active.past', 'active.present.indicative'],
      answer: 0,
      cardKey: 'verbTense:sound:1:active.past:3ms',
      dimensions: ['tenses'],
      inputModes: ['multiple-choice'],
    }
    await render(<ExerciseSession {...sessionProps({ exercise: tenseExercise })} />)

    expect(screen.getByRole('radio', { name: 'Past' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Present' })).toBeTruthy()
  })
})
