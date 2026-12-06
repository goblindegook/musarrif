import { cleanup, screen, within } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { getVerbById } from '../../../../src/paradigms/verbs'
import { renderWithProviders } from '../test/fixtures'
import { Search } from './SearchBox'

const noop = () => {}

describe('Search mobile behavior', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 500,
    })
    window.scrollTo = vi.fn()
  })

  afterEach(() => {
    cleanup()
  })

  test('does not keep mobile behavior after resizing to desktop', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    const input = container.querySelector('input[type="search"]')

    await Promise.resolve()

    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1200,
    })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    await user.click(input as HTMLInputElement)

    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  test('applies mobile behavior after resizing from desktop', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1200,
    })

    const { container } = renderWithProviders(<Search onSelect={noop} />)
    const input = container.querySelector('input[type="search"]')

    await Promise.resolve()

    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 500,
    })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    await user.click(input as HTMLInputElement)

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0 })
  })

  test('combobox links to listbox with aria-controls', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    const input = container.querySelector('input[type="search"]')!
    await user.type(input, 'ktb')

    const listbox = container.querySelector('[role="listbox"]')
    expect(input).toHaveAttribute('aria-controls', listbox!.id)
  })

  test('tabbing from the input into the suggestions keeps the list open and moves focus into it', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    const input = screen.getByLabelText('Verb')
    await user.type(input, 'ktb')

    await user.tab()

    expect(document.activeElement).toHaveAttribute('role', 'option')
    expect(container.querySelector('[role="listbox"]')).toBeInTheDocument()
  })

  test('search input lang follows typed script', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    const input = container.querySelector('input[type="search"]')!

    await user.type(input, 'kataba')
    expect(input).toHaveAttribute('lang', 'en')

    await user.clear(input)
    await user.type(input, 'كتب')
    expect(input).toHaveAttribute('lang', 'ar')
  })
})

describe('Search readings', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  test('lists a Matching forms section above the Verbs section', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    await user.type(screen.getByLabelText('Verb'), 'تعلم')

    const listbox = within(container.querySelector<HTMLElement>('[role="listbox"]')!)
    const readingsHeader = listbox.getByText('Matching forms')
    const verbsHeader = listbox.getByText('Verbs')
    expect({
      readings: container.querySelectorAll('[id^="search-reading-"]').length,
      verbs: container.querySelectorAll('[id^="search-suggestion-"]').length > 0,
      readingsFirst: Boolean(readingsHeader.compareDocumentPosition(verbsHeader) & Node.DOCUMENT_POSITION_FOLLOWING),
    }).toEqual({ readings: 40, verbs: true, readingsFirst: true })
  })

  test('a reading shows the gloss, the tense and the pronoun', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    await user.type(screen.getByLabelText('Verb'), 'تعلم')

    expect(container.querySelector('[id^="search-reading-Elm-1-active.present.indicative-3fs-"]')).toHaveTextContent(
      'to know · Active Present · 3rd f. s.',
    )
  })

  test('a one-letter query lists readings and verbs', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    await user.type(screen.getByLabelText('Verb'), 'ق')

    const listbox = within(container.querySelector<HTMLElement>('[role="listbox"]')!)
    expect(container.querySelector('[id^="search-reading-wqy-1-active.imperative-2ms-"]')).toHaveTextContent(
      'Imperative · 2nd m. s.',
    )
    expect(listbox.getByText('Verbs')).toBeInTheDocument()
  })

  test('clicking a reading selects it', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onSelect = vi.fn()
    const { container } = renderWithProviders(<Search onSelect={onSelect} />)
    await user.type(screen.getByLabelText('Verb'), 'تعلم')

    await user.click(container.querySelector('[id^="search-reading-Elm-1-active.present.indicative-3fs-"]')!)

    expect(onSelect).toHaveBeenCalledWith(getVerbById('Elm-1'), {
      verb: getVerbById('Elm-1'),
      paradigm: 'active.present.indicative',
      pronoun: '3fs',
      form: 'تَعْلَمُ',
    })
  })

  test('Enter picks the first reading when nothing is highlighted', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onSelect = vi.fn()
    renderWithProviders(<Search onSelect={onSelect} />)
    await user.type(screen.getByLabelText('Verb'), 'تَعلَمُ')

    await user.keyboard('{Enter}')

    expect(onSelect).toHaveBeenCalledWith(getVerbById('Elm-1'), {
      verb: getVerbById('Elm-1'),
      paradigm: 'active.present.indicative',
      pronoun: '2ms',
      form: 'تَعْلَمُ',
    })
  })

  test('arrow keys move from the last reading into the verbs', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onSelect = vi.fn()
    renderWithProviders(<Search onSelect={onSelect} />)
    await user.type(screen.getByLabelText('Verb'), 'تَعلَمُ')

    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

    expect(onSelect).toHaveBeenCalledWith(getVerbById('Elm-1'))
  })

  test('an Arabic UI reading starts with the tense and carries no gloss', async () => {
    localStorage.setItem('conjugator:language', JSON.stringify('ar'))
    localStorage.setItem('conjugator:diacriticsPreference', JSON.stringify('all'))
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = renderWithProviders(<Search onSelect={noop} />)
    await user.type(container.querySelector('input[type="search"]')!, 'تعلم')

    expect(container.querySelector('[id^="search-reading-Elm-1-active.present.indicative-3fs-"]')?.textContent).toMatch(
      /^ٱلْمُضَارِعُ ٱلْمَعْلُومُ/,
    )
  })
})
