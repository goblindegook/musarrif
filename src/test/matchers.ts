import { transliterate } from '@pacote/buckwalter'
import { diff } from '@vitest/utils/diff'
import type { MatcherState } from 'vitest'
import { SUKOON } from '../paradigms/tokens'
import { mapRecord } from '../primitives/objects'

interface FormOptions {
  // ElixirFM writes no sukūn, so its forms only agree with ours once both drop it.
  ignoreSukuns?: boolean
}

export const matchers = {
  toMatchObjectT(this: MatcherState, received: unknown, expected: unknown, options?: FormOptions) {
    received = normaliseForms(stringifyWords(received), options)
    expected = acceptSubsets(received, normaliseForms(expected, options))
    const pass = this.equals(received, expected, [this.utils.iterableEquality, this.utils.subsetEquality])

    if (pass) {
      return {
        pass,
        message: () => '',
      }
    }

    const originalDiff = this.utils.diff?.(expected, received, { expand: this.expand })
    const transliteratedDiff = diff(transliterateValue(expected), transliterateValue(received), { expand: this.expand })

    return {
      pass,
      message: () => {
        return [originalDiff, 'Transliterated diff:', transliteratedDiff].join('\n\n')
      },
    }
  },
  toMatchT(this: MatcherState, received: unknown, expected: unknown, options?: FormOptions) {
    received = normaliseForms(stringifyWords(received), options)
    expected = acceptSubsets(received, normaliseForms(stringifyWords(expected), options))
    const pass = this.equals(received, expected, [this.utils.iterableEquality])

    if (pass) {
      return {
        pass,
        message: () => '',
      }
    }

    const originalDiff = this.utils.diff?.(expected, received, { expand: this.expand })
    const transliteratedDiff = diff(transliterateValue(expected), transliterateValue(received), { expand: this.expand })

    return {
      pass,
      message: () => {
        return [originalDiff, 'Transliterated diff:', transliteratedDiff].join('\n\n')
      },
    }
  },
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value != null && typeof value === 'object' && value.constructor === Object

const stringifyWords = (value: unknown): unknown => {
  if (isAsymmetricMatcher(value)) return value
  if (Array.isArray(value)) return value.map(stringifyWords)
  if (value instanceof Set) return new Set([...value].map(stringifyWords))
  if (isRecord(value) && typeof value.toString === 'function' && value.toString !== Object.prototype.toString)
    return String(value)
  if (isRecord(value)) return mapRecord(value, stringifyWords)
  if (value == null || typeof value !== 'object') return value
  return String(value)
}

const normaliseForms = (value: unknown, options?: FormOptions): unknown =>
  sortForms(options?.ignoreSukuns ? withoutSukuns(value) : value)

const withoutSukuns = (value: unknown): unknown => {
  if (typeof value === 'string') return value.replaceAll(String(SUKOON), '')
  if (Array.isArray(value)) return value.map(withoutSukuns)
  if (value instanceof Set) return new Set([...value].map(withoutSukuns))
  if (isRecord(value)) return mapRecord(value, withoutSukuns)
  return value
}

// A paradigm cell lists every correct form; which one a source writes first is not part of the grammar.
const sortForms = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    const items = value.map(sortForms)
    return items.every((item) => typeof item === 'string') ? [...items].sort() : items
  }
  if (isRecord(value)) return mapRecord(value, sortForms)
  return value
}

// A source can list a variant the engine does not derive (Wiktionary's اُؤْمُرْ next to مُرْ): a cell agrees
// when the engine gives at least one form and all of them are among the source's.
const acceptSubsets = (received: unknown, expected: unknown): unknown => {
  if (isFormList(received) && isFormList(expected))
    return received.length > 0 && received.every((form) => expected.includes(form)) ? received : expected
  if (isRecord(received) && isRecord(expected))
    return mapRecord(expected, (value, key) => acceptSubsets(received[key], value))
  return expected
}

const isFormList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

const isAsymmetricMatcher = (value: unknown): value is { sample: unknown } =>
  value != null && typeof (value as { asymmetricMatch?: unknown }).asymmetricMatch === 'function'

const transliterateValue = (value: unknown): unknown => {
  if (typeof value === 'string') return transliterate(value)
  if (Array.isArray(value)) return value.map(transliterateValue)
  if (value instanceof Set) return new Set([...value].map(transliterateValue))
  if (isAsymmetricMatcher(value))
    return Object.assign(Object.create(Object.getPrototypeOf(value)), value, {
      sample: transliterateValue(value.sample),
    })

  if (isRecord(value)) return mapRecord(value, transliterateValue)
  return value
}
