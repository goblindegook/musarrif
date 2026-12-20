import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import type { Reading } from '../../../../../src/paradigms/analyser'
import type { DisplayVerb } from '../../../../../src/paradigms/verb-types'
import { getVerbById } from '../../../../../src/paradigms/verbs'
import { playKeyClick } from '../../../modules/musarrif-apple-services/src/KeyClick'
import { DEFAULT_FILTERS } from './filter-model'
import { VerbBuilder } from './VerbBuilder'
import { VerbList } from './VerbList'

function hasIncludedVerb(label: string) {
  return screen.getAllByTestId('verb-row').some((row) => row.props.accessibilityLabel === label)
}

jest.mock('../../../modules/musarrif-apple-services/src/KeyClick', () => ({ playKeyClick: jest.fn() }))

beforeEach(() => jest.useFakeTimers())

afterEach(async () => {
  await act(() => jest.runOnlyPendingTimers())
  jest.useRealTimers()
})

describe('browse flow', () => {
  test('searches within the included verbs on the same list screen', async () => {
    await render(<VerbList language="en" query="kataba" onSelect={jest.fn<void, [DisplayVerb]>()} />)

    expect(screen.getByRole('button', { name: /كَتَبَ.*to write/u })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /كَانَ/u })).toBeNull()
  })

  test('uses the selected diacritics setting for search results', async () => {
    await render(<VerbList language="en" query="kataba" diacriticsPreference="none" onSelect={jest.fn()} />)

    expect(screen.getAllByRole('button', { name: /كتب.*to write/u }).length).toBeGreaterThan(0)
    expect(screen.queryByText('كَتَبَ')).toBeNull()
  })

  test.each([
    ['Arabic lemma', 'كَتَبَ'],
    ['inflected Arabic form', 'يكتب'],
    ['Buckwalter root', 'ktb'],
    ['romanized lemma', 'kataba'],
    ['English translation', 'write'],
  ])('selects the canonical verb for a %s query', async (_description, query) => {
    const onSelect = jest.fn<void, [DisplayVerb]>()
    await render(<VerbList language="en" query={query} onSelect={onSelect} />)

    await fireEvent.press(screen.getByRole('button', { name: 'كَتَبَ, Form I, ◌َ / ◌ُ, to write' }))

    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'ktb-1' }))
  })

  test('builds a verb from three root letters, a form, and the selected Form I vowel pattern', async () => {
    const onSelect = jest.fn<void, [DisplayVerb]>()
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <VerbBuilder language="en" onSelect={onSelect} />
      </SafeAreaProvider>,
    )

    await fireEvent.press(screen.getByTestId('root-slot-1'))
    await fireEvent.press(screen.getByRole('button', { name: 'Select letter ث' }))
    expect(playKeyClick).toHaveBeenCalledTimes(1)
    await fireEvent.press(screen.getByTestId('root-slot-2'))
    await fireEvent.press(screen.getByRole('button', { name: 'Select letter ن' }))
    await fireEvent.press(screen.getByTestId('root-slot-3'))
    await fireEvent.press(screen.getByRole('button', { name: 'Select letter ي' }))
    await fireEvent.press(screen.getByTestId('form-1'))
    await fireEvent.press(screen.getByTestId('pattern-a-i'))
    await fireEvent.press(screen.getByTestId('build-submit'))

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ root: expect.objectContaining({ text: 'ثني' }), form: 1, vowels: 'a-i' }),
    )
  })

  test('names the verb on the build button once the root is complete', async () => {
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <VerbBuilder diacriticsPreference="all" language="en" onSelect={jest.fn()} />
      </SafeAreaProvider>,
    )

    expect(screen.getByText('Conjugate')).toBeTruthy()
    await fireEvent.press(screen.getByTestId('root-slot-1'))
    await fireEvent.press(screen.getByRole('button', { name: 'Select letter ث' }))
    await fireEvent.press(screen.getByTestId('root-slot-2'))
    await fireEvent.press(screen.getByRole('button', { name: 'Select letter ن' }))
    await fireEvent.press(screen.getByTestId('root-slot-3'))
    await fireEvent.press(screen.getByRole('button', { name: 'Select letter ي' }))
    await fireEvent.press(screen.getByTestId('pattern-a-i'))

    expect(screen.getByText('Conjugate ثَنَى')).toBeTruthy()
  })

  test('selects a verb from the favorites-filtered list', async () => {
    const onSelect = jest.fn<void, [DisplayVerb]>()
    await render(
      <VerbList
        filters={{ ...DEFAULT_FILTERS, group: 'favourites' }}
        language="en"
        favouriteVerbIDs={new Set(['ktb-1'])}
        onSelect={onSelect}
      />,
    )

    await fireEvent.press(screen.getByTestId('verb-row'))

    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'ktb-1' }))
  })

  test('switches between frequency and Arabic alphabetical order', async () => {
    const onSelect = jest.fn<void, [DisplayVerb]>()
    const { rerender } = await render(<VerbList language="en" onSelect={onSelect} />)

    expect(hasIncludedVerb('كَانَ, Form I, ◌َ / ◌ُ, to be')).toBe(true)
    await rerender(
      <VerbList filters={{ ...DEFAULT_FILTERS, sort: 'alphabetical' }} language="en" onSelect={onSelect} />,
    )
    expect(hasIncludedVerb('كَانَ, Form I, ◌َ / ◌ُ, to be')).toBe(false)
  })

  test('intersects form, root, and group filters and keeps the group filter exclusive', async () => {
    const favorites = new Set(['ktb-1', 'ktb-2'])
    const onSelect = jest.fn<void, [DisplayVerb]>()
    const { rerender } = await render(
      <VerbList
        filters={{ ...DEFAULT_FILTERS, form: '1', rootShapes: ['sound'], group: 'favourites' }}
        language="en"
        favouriteVerbIDs={favorites}
        onSelect={onSelect}
      />,
    )

    expect(hasIncludedVerb('كَتَبَ, Form I, ◌َ / ◌ُ, to write')).toBe(true)

    await rerender(
      <VerbList
        filters={{ ...DEFAULT_FILTERS, group: 'kana' }}
        language="en"
        favouriteVerbIDs={favorites}
        onSelect={onSelect}
      />,
    )
    expect(hasIncludedVerb('كَانَ, Form I, ◌َ / ◌ُ, to be')).toBe(true)
  })

  describe('readings', () => {
    test('lists every reading above the verbs for a bare form', async () => {
      await render(<VerbList language="en" query="تعلم" onSelect={jest.fn()} />)

      expect(screen.getByText('Matching forms')).toBeTruthy()
      expect(screen.getByText('Verbs')).toBeTruthy()
      expect(screen.getAllByTestId('reading-row')).toHaveLength(40)
      expect(screen.getAllByTestId('verb-row').length).toBeGreaterThan(0)
    })

    test('keeps only the readings of verbs that pass the filters', async () => {
      await render(
        <VerbList filters={{ ...DEFAULT_FILTERS, form: '4' }} language="en" query="تعلم" onSelect={jest.fn()} />,
      )

      const readings = screen.getAllByTestId('reading-row')
      expect(readings).toHaveLength(12)
      expect(readings.map((row) => row.props.accessibilityLabel.split(',')[0])).toEqual(Array(12).fill('أَعْلَمَ'))
      expect(hasIncludedVerb('أَعْلَمَ, Form IV, to inform')).toBe(true)
    })

    test('hides the Matching forms heading when the filters leave no reading', async () => {
      await render(
        <VerbList filters={{ ...DEFAULT_FILTERS, form: '3' }} language="en" query="كَتَبَ" onSelect={jest.fn()} />,
      )

      expect(screen.getByText('Verbs')).toBeTruthy()
      expect(screen.queryByText('Matching forms')).toBeNull()
    })

    test('shows readings and verbs for a one-letter query', async () => {
      await render(<VerbList language="en" query="ق" onSelect={jest.fn()} />)

      expect(screen.getAllByTestId('reading-row').length).toBeGreaterThan(0)
      expect(screen.getAllByTestId('verb-row').length).toBeGreaterThan(0)
    })

    test('orders each section by the alphabetical sort', async () => {
      await render(
        <VerbList
          filters={{ ...DEFAULT_FILTERS, sort: 'alphabetical' }}
          language="en"
          query="تعلم"
          onSelect={jest.fn()}
        />,
      )

      const lemmaOf = (row: { props: Record<string, string> }) => row.props.accessibilityLabel.split(',')[0]
      expect(lemmaOf(screen.getAllByTestId('reading-row')[0])).toBe(lemmaOf(screen.getAllByTestId('verb-row')[0]))
    })

    test('selects a reading with its verb, paradigm, pronoun and form', async () => {
      const onSelect = jest.fn<void, [DisplayVerb, Reading?]>()
      await render(<VerbList language="en" query="تعلم" onSelect={onSelect} />)

      await fireEvent.press(screen.getByRole('button', { name: /^عَلِمَ.*to know, Active Present, 3rd f\. s\.$/u }))

      expect(onSelect).toHaveBeenCalledWith(getVerbById('Elm-1'), {
        verb: getVerbById('Elm-1'),
        paradigm: 'active.present.indicative',
        pronoun: '3fs',
        form: 'تَعْلَمُ',
      })
    })
  })
})
