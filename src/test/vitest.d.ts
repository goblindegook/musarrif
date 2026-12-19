import 'vitest'

declare module 'vitest' {
  interface Assertion {
    toMatchObjectT(expected: unknown, options?: { ignoreSukuns?: boolean }): void
    toMatchT(expected: unknown, options?: { ignoreSukuns?: boolean }): void
  }
  interface AsymmetricMatchersContaining {
    toMatchObjectT(expected: unknown, options?: { ignoreSukuns?: boolean }): void
    toMatchT(expected: unknown, options?: { ignoreSukuns?: boolean }): void
  }
}
