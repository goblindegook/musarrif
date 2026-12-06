import { cleanup, screen } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { currentUrl, renderApp } from './test/fixtures'

beforeEach(() => {
  cleanup()
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Search', () => {
  it('navigates when selecting a verb from search', async () => {
    renderApp('/#/verbs')
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const input = screen.getByLabelText('Verb')

    await user.type(input, 'كتب')
    await user.click(document.querySelector('[id="search-suggestion-ktb-1"]')!)

    expect(currentUrl()).toBe('/verbs/ktb-1/')
  })

  it('opens the tense of a selected reading with its pronoun row marked', async () => {
    renderApp('/#/verbs')
    const user = userEvent.setup({ pointerEventsCheck: 0 })

    await user.type(screen.getByLabelText('Verb'), 'تَعلَمُ')
    await user.click(document.querySelector('[id^="search-reading-Elm-1-active.present.indicative-2ms-"]')!)

    expect({
      url: `${currentUrl()}${window.location.hash}`,
      pronounRows: document.querySelectorAll('[id="2ms"]').length,
    }).toEqual({ url: '/verbs/Elm-1/active/present/indicative/#2ms', pronounRows: 1 })
  })

  it('opens the verb of a selected nominal reading with that nominal marked', async () => {
    renderApp('/#/verbs')
    const user = userEvent.setup({ pointerEventsCheck: 0 })

    await user.type(screen.getByLabelText('Verb'), 'عالم')
    await user.click(document.querySelector('[id^="search-reading-Elm-1-active.participle-n-"]')!)

    expect({
      url: `${currentUrl()}${window.location.hash}`,
      nominals: document.querySelectorAll('[id="active.participle"]').length,
    }).toEqual({ url: '/verbs/Elm-1/#active.participle', nominals: 1 })
  })
})
