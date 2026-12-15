import { cleanup, screen } from '@testing-library/preact'
import { afterEach, describe, expect, test } from 'vitest'
import { renderWithProviders } from '../test/fixtures'
import { RootInsights } from './RootInsights'

afterEach(() => {
  cleanup()
})

describe('RootInsights', () => {
  test('biliteral quadriliteral root shows the repetition description', () => {
    renderWithProviders(<RootInsights root="زلزل" rootId="root.zlzl" />)
    expect(
      screen.getByText(/first two radicals repeat as the third and fourth/i, { selector: 'p' }),
    ).toBeInTheDocument()
  })

  test('sound triliteral root shows the generic strong-root description', () => {
    renderWithProviders(<RootInsights root="كتب" rootId="root.ktb" />)
    expect(screen.getByText(/strong root: all its radicals are consonants/i, { selector: 'p' })).toBeInTheDocument()
  })

  test('renders Arabic marked up in the description as Arabic text', () => {
    renderWithProviders(<RootInsights root="ودد" rootId="root.wdd" />)
    expect(screen.getByText('وَدَّ، يَوَدُّ')).toHaveAttribute('lang', 'ar')
  })
})
