import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { HttpResponse, http } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import { loadHansWehr, lookupRoot, masdarsInGloss, matchesNoun, toHansWehrRoman } from './hanswehr.mts'

const BASE_URL = 'https://hanswehr.app/dict/'

const DATASET = [
  {
    root: 'روح / ريح',
    searchableRoots: ['روح'],
    forms: [
      {
        text: 'رَوَّحَ',
        form: 'II',
        transliteration: 'rawwaḥa',
        translation: { text: 'to fan (air); <i>rayyaḥa </i>to give (ه‎ s. o.) rest' },
      },
      {
        text: 'أَرْوَح',
        form: 'IV',
        transliteration: 'arwaḥa',
        translation: { text: 'to stink, smell bad' },
      },
    ],
  },
  {
    root: 'أدم',
    searchableRoots: ['ادم'],
    forms: [{ text: 'أدمة', form: 'I', transliteration: 'adama', translation: { text: 'skin' } }],
    nouns: [
      { text: 'أَديم', transliteration: 'adīm' },
      { text: 'أَدّام', transliteration: 'addām' },
    ],
  },
  {
    root: 'بكر',
    searchableRoots: ['بكر'],
    forms: [{ text: null, form: 'II', transliteration: '', translation: { text: 'to set out early' } }],
  },
  {
    root: 'وهب',
    searchableRoots: ['وهب'],
    nouns: [{ text: 'ھِبَة', transliteration: 'hiba' }],
  },
]

const requests: string[] = []
const originalCwd = process.cwd()
let cacheCwd: string | undefined

const server = setupServer(
  http.get(`${BASE_URL}manifest.json`, () => {
    requests.push('manifest')
    return HttpResponse.json({ url_gz: 'hans_wehr.v1.abc.json.gz' })
  }),
  http.get(`${BASE_URL}hans_wehr.v1.abc.json.gz`, () => {
    requests.push('dataset')
    return new HttpResponse(gzipSync(JSON.stringify(DATASET)), { status: 200 })
  }),
)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

beforeEach(() => {
  cacheCwd = mkdtempSync(join(tmpdir(), 'musarrif-hanswehr-cache-'))
  process.chdir(cacheCwd)
})

afterEach(() => {
  requests.length = 0
  server.resetHandlers()
  if (cacheCwd) {
    process.chdir(originalCwd)
    rmSync(cacheCwd, { recursive: true, force: true })
  }
  cacheCwd = undefined
})

afterAll(() => {
  server.close()
})

describe('lookupRoot', () => {
  test('returns each form of the root with its markup and direction marks stripped', async () => {
    expect(await lookupRoot('روح')).toEqual([
      { roman: 'II', lemma: 'رَوَّحَ', translit: 'rawwaḥa', gloss: 'to fan (air); rayyaḥa to give (ه s. o.) rest' },
      { roman: 'IV', lemma: 'أَرْوَح', translit: 'arwaḥa', gloss: 'to stink, smell bad' },
    ])
  })

  test('matches a hamzated root against the alif Hans Wehr files it under', async () => {
    expect(await lookupRoot('أدم')).toMatchObject([{ roman: 'I', gloss: 'skin' }])
  })

  test('returns an empty lemma for a form the dictionary left without its Arabic text', async () => {
    expect(await lookupRoot('بكر')).toEqual([{ roman: 'II', lemma: '', translit: '', gloss: 'to set out early' }])
  })

  test('returns nothing for a root the dictionary does not hold', async () => {
    expect(await lookupRoot('كتب')).toEqual([])
  })

  test('downloads the dataset once and reuses the cached copy', async () => {
    await lookupRoot('روح')
    await lookupRoot('أدم')

    expect(requests.filter((request) => request === 'dataset')).toHaveLength(1)
  })
})

describe('loadHansWehr', () => {
  test("returns a root's forms and its vocalised nouns", async () => {
    const lookup = await loadHansWehr()

    expect(lookup('أدم')).toEqual({
      forms: [{ roman: 'I', lemma: 'أدمة', translit: 'adama', gloss: 'skin' }],
      nouns: ['أَديم', 'أَدّام'],
    })
  })

  test('spells a noun with the hā’ Arabic text uses, not the Urdu hā’ the dictionary scan has', async () => {
    const lookup = await loadHansWehr()

    expect(lookup('وهب').nouns).toEqual(['هِبَة'])
  })
})

describe('matchesNoun', () => {
  test.each([
    ['مَكْتَب', 'مَكْتَب'],
    ['كَاتِب', 'كاتِب'],
    ['أَدَّام', 'أَدّام'],
  ])('%s matches the partly vocalised %s', (form, noun) => {
    expect(matchesNoun(form, noun)).toBe(true)
  })

  test.each([
    ['كَتَبَة', 'كِتابَة'],
    ['حِيطَة', 'حَيْطَة'],
    ['كَائِب', 'كَئِب'],
  ])('%s does not match %s', (form, noun) => {
    expect(matchesNoun(form, noun)).toBe(false)
  })
})

describe('masdarsInGloss', () => {
  test('returns the romanised verbal nouns in the parentheses, without Arabic or English notes', () => {
    expect(masdarsInGloss('(sail, سيلان‎ sayalān) to flow, stream (ھـ‎ s. th.)')).toEqual(['sail', 'sayalān'])
  })

  test('includes the verbal nouns of a second verb inside the same entry', () => {
    expect(masdarsInGloss('(كھول‎ kuhūl), kahula u (كھولة‎ kuhūla) to be middle-aged')).toEqual(['kuhūl', 'kuhūla'])
  })
})

describe('toHansWehrRoman', () => {
  test.each([
    ['Hawo*', 'ḥauḏ'],
    ['say~iy', 'sayyī'],
    ['>aTor', 'aṭr'],
    ['wabuwbap', 'wabūba'],
    ["hanaA'", 'hanā’'],
    ['Euluw~', '‘ulūw'],
    ['maHaba~p', 'maḥabba'],
    ['Eubuwdiya~p', '‘ubūdīya'],
    ['$aZi~', 'šaẓẓi'],
    ['su&aAl', 'su’āl'],
    ['$akowaY', 'šakwā'],
    ['vaqaAlap', 'ṯaqāla'],
    ['|xir', 'āḵir'],
  ])('romanises %s as %s', (buckwalter, roman) => {
    expect(toHansWehrRoman(buckwalter)).toBe(roman)
  })
})
