import { cleanup, screen } from '@testing-library/preact'
import { afterEach, describe, expect, test } from 'vitest'
import { getVerb } from '../../../../src/paradigms/verbs'
import { renderWithProviders } from '../test/fixtures'
import { RootInsights } from './RootInsights'

afterEach(() => {
  cleanup()
})

describe('RootInsights', () => {
  test('biliteral quadriliteral root shows the repetition description', () => {
    renderWithProviders(<RootInsights root={getVerb('زلزل', 1).root} rootId="root.zlzl" />)
    expect(
      screen.getByText(/first two radicals repeat as the third and fourth/i, { selector: 'p' }),
    ).toBeInTheDocument()
  })

  test('sound triliteral root shows the generic strong-root description', () => {
    renderWithProviders(<RootInsights root={getVerb('كتب', 1).root} rootId="root.ktb" />)
    expect(screen.getByText(/strong root: all its radicals are consonants/i, { selector: 'p' })).toBeInTheDocument()
  })

  test('renders Arabic marked up in the description as Arabic text', () => {
    renderWithProviders(<RootInsights root={getVerb('ودد', 1).root} rootId="root.wdd" />)
    expect(screen.getByText('وَدَّ، يَوَدُّ')).toHaveAttribute('lang', 'ar')
  })
})
