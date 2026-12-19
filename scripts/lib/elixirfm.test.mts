import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { HttpResponse, http } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import { getVerb, getVerbById } from '../../src/paradigms/verbs'
import {
  compareForm,
  fetchParadigms,
  fromTag,
  isSameLexeme,
  isSameVowelPattern,
  lookupRoot,
  resolveVerb,
  toTag,
} from './elixirfm.mts'

const ELIXIR_URL = 'https://quest.ms.mff.cuni.cz/cgi-bin/elixir/index.fcgi'

const RESOLVE_HTML = `
<table cellspacing="0" class="lexeme">
  <tr>
    <td class="xtag" title="verb">V</td>
    <td class="phon" title="citation form">katab</td>
    <td class="orth" title="citation form">كَتَبَ</td>
    <td class="root" title="root of citation form">k t b كتب</td>
    <td class="morphs" title="morphs of citation form">FaCaL</td>
    <td class="class" title="derivational class">I</td>
    <td class="reflex" title="lexical reference">"write"</td>
    <td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(111,2)" title="inflect this lexeme">Inflect</a></td>
  </tr>
</table>
<table cellspacing="0" class="lexeme">
  <tr>
    <td class="xtag" title="verb">V</td>
    <td class="phon" title="citation form">idharajj</td>
    <td class="orth" title="citation form">اِدْحَرَجَّ</td>
    <td class="root" title="root of citation form">d ḥ r ǧ دحرج</td>
    <td class="morphs" title="morphs of citation form">IKRaDaSS</td>
    <td class="class" title="derivational class">IVq</td>
    <td class="reflex" title="lexical reference">"roll"</td>
    <td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(333,4)" title="inflect this lexeme">Inflect</a></td>
  </tr>
</table>
`

const INFLECT_HTML = `
<table cellspacing="0">
  <tr><td class="xtag" title="perfective verb, active voice, first person, masculine gender, singular number">VP-A-1MS--</td><td class="orth" title="inflected form">كَتَبْتُ</td></tr>
  <tr><td class="xtag" title="perfective verb, active voice, second person, masculine gender, singular number">VP-A-2MS--</td><td class="orth" title="inflected form">كَتَبْتَ</td></tr>
  <tr><td class="xtag" title="perfective verb, active voice, third person, masculine gender, singular number">VP-A-3MS--</td><td class="orth" title="inflected form">كَتَبَ</td></tr>
  <tr><td class="xtag" title="imperfective verb, active voice, first person, masculine gender, singular number">VIIA-1MS--</td><td class="orth" title="inflected form">أَكْتُبُ</td></tr>
  <tr><td class="xtag" title="imperfective verb, active voice, second person, masculine gender, singular number">VIIA-2MS--</td><td class="orth" title="inflected form">تَكْتُبُ</td></tr>
  <tr><td class="xtag" title="imperfective verb, active voice, third person, masculine gender, singular number">VIIA-3MS--</td><td class="orth" title="inflected form">يَكْتُبُ</td></tr>
  <tr><td class="xtag" title="imperative verb, jussive mood, masculine gender, singular number">VCJ---MS--</td><td class="orth" title="inflected form">اُكْتُبْ</td></tr>
  <tr><td class="xtag" title="imperative verb, jussive mood, feminine gender, singular number">VCJ---FS--</td><td class="orth" title="inflected form">اُكْتُبِي</td></tr>
  <tr><td class="xtag" title="imperative verb, jussive mood, masculine gender, dual number">VCJ---MD--</td><td class="orth" title="inflected form">اُكْتُبَا</td></tr>
  <tr><td class="xtag" title="perfective verb, passive voice, third person, masculine gender, singular number">VP-P-3MS--</td><td class="orth" title="inflected form">كُتِبَ</td></tr>
</table>
`

const DERIVE_HTML = `
<table cellspacing="0">
  <tr><td class="xtag" title="noun">N---------</td><td class="orth" title="derived form">كِتَابَة</td></tr>
  <tr><td class="xtag" title="adjective, active voice">A--A------</td><td class="orth" title="derived form">كَاتِب</td></tr>
  <tr><td class="xtag" title="adjective, passive voice">A--P------</td><td class="orth" title="derived form">مَكْتُوب</td></tr>
</table>
`

const requests: Array<Record<string, string>> = []
const originalCwd = process.cwd()
let cacheCwd: string | undefined

const server = setupServer(
  http.post(ELIXIR_URL, async ({ request }) => {
    const params = new URLSearchParams(await request.text())
    const data = Object.fromEntries(params.entries())
    requests.push(data)

    if (data.mode === 'resolve') return new HttpResponse(RESOLVE_HTML, { status: 200 })
    if (data.mode === 'inflect') return new HttpResponse(INFLECT_HTML, { status: 200 })
    if (data.mode === 'derive') return new HttpResponse(DERIVE_HTML, { status: 200 })

    return new HttpResponse('unexpected request', { status: 500 })
  }),
)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

beforeEach(() => {
  cacheCwd = mkdtempSync(join(tmpdir(), 'musarrif-elixirfm-cache-'))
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

describe('fetchElixirFmParadigms', () => {
  test('reuses the cached responses for a repeated verb lookup', async () => {
    const first = await fetchParadigms(getVerbById('ktb-1')!)
    const second = await fetchParadigms(getVerbById('ktb-1')!)

    expect(second).toEqual(first)
    expect(requests).toHaveLength(3)
  })

  test('refuses a lexeme ElixirFM vocalises as a different verb of the same root and form', async () => {
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const data = Object.fromEntries(new URLSearchParams(await request.text()).entries())
        if (data.mode === 'resolve') return new HttpResponse(RESOLVE_HTML.replace('كَتَبَ', 'كَتُبَ'), { status: 200 })
        if (data.mode === 'inflect') return new HttpResponse(INFLECT_HTML, { status: 200 })
        return new HttpResponse(DERIVE_HTML, { status: 200 })
      }),
    )

    await expect(fetchParadigms(getVerbById('ktb-1')!)).rejects.toThrow('كَتُبَ')
  })

  test('parses resolved, inflected, and derived forms through the public loader', async () => {
    const paradigms = await fetchParadigms(getVerbById('ktb-1')!)

    expect(paradigms).toEqual({
      paradigms: {
        'active past': {
          '1s': ['كَتَبْتُ'],
          '2ms': ['كَتَبْتَ'],
          '3ms': ['كَتَبَ'],
        },
        'active present indicative': {
          '1s': ['أَكْتُبُ'],
          '2ms': ['تَكْتُبُ'],
          '3ms': ['يَكْتُبُ'],
        },
        'active imperative': {
          '2ms': ['اُكْتُبْ'],
          '2fs': ['اُكْتُبِي'],
          '2d': ['اُكْتُبَا'],
        },
        'passive past': {
          '3ms': ['كُتِبَ'],
        },
      },
      nominals: {
        activeParticiple: 'كَاتِب',
        masdar: ['كِتَابَة'],
        passiveParticiple: 'مَكْتُوب',
      },
      matcherOptions: { ignoreSukuns: true },
    })

    expect(requests).toEqual([
      {
        code: 'Unicode',
        mode: 'resolve',
        submit: 'Resolve',
        text: 'كَتَبَ',
      },
      {
        clip: '(111,2)',
        mode: 'inflect',
        submit: 'Inflect',
        text: 'perfect imperfect active passive imperative',
      },
      {
        clip: '(111,2)',
        mode: 'derive',
        submit: 'Derive',
        text: 'verb noun adjective',
      },
    ])
  })

  test('normalises ElixirFM combining-mark order to NFC', async () => {
    const shaddaFirst = 'رَوَّحَ'
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const data = Object.fromEntries(new URLSearchParams(await request.text()).entries())
        if (data.mode === 'resolve') return new HttpResponse(RESOLVE_HTML, { status: 200 })
        if (data.mode === 'inflect')
          return new HttpResponse(
            `<table><tr><td class="xtag">VP-A-3MS--</td><td class="orth">${shaddaFirst}</td></tr></table>`,
            { status: 200 },
          )
        return new HttpResponse(
          `<table><tr><td class="xtag">A--P------</td><td class="orth">م${shaddaFirst}</td></tr></table>`,
          { status: 200 },
        )
      }),
    )

    const paradigms = await fetchParadigms(getVerbById('ktb-1')!)

    expect(paradigms.paradigms['active past']?.['3ms']).toEqual([shaddaFirst.normalize('NFC')])
    expect(paradigms.nominals.passiveParticiple).toBe(`م${shaddaFirst}`.normalize('NFC'))
  })

  test('selects the entry matching the verb form', async () => {
    const paradigms = await fetchParadigms(getVerbById('dHrj-4')!)

    expect(paradigms).toMatchObject({
      nominals: { masdar: ['كِتَابَة'] },
      paradigms: {
        'active past': {
          '1s': ['كَتَبْتُ'],
          '3ms': ['كَتَبَ'],
        },
      },
    })

    expect(requests).toEqual([
      {
        code: 'Unicode',
        mode: 'resolve',
        submit: 'Resolve',
        text: 'اِدْحَرَجَّ',
      },
      {
        clip: '(333,4)',
        mode: 'inflect',
        submit: 'Inflect',
        text: 'perfect imperfect active passive imperative',
      },
      {
        clip: '(333,4)',
        mode: 'derive',
        submit: 'Derive',
        text: 'verb noun adjective',
      },
    ])
  })
})

describe('compareForm', () => {
  test('matches identical forms', () => {
    expect(compareForm(['كَتَبَ'], 'كَتَبَ')).toBe('match')
  })

  test('matches when only Muṣarrif marks sukūn, which ElixirFM omits', () => {
    expect(compareForm(['كَتَبْتُ'], 'كَتَبتُ')).toBe('match')
  })

  test('matches across combining-mark order', () => {
    expect(compareForm(['صَمَّ'.normalize('NFD')], 'صَمَّ'.normalize('NFC'))).toBe('match')
  })

  test('matches when ElixirFM writes any of the forms of the cell', () => {
    expect(compareForm(['يَمُدَّ', 'يَمُدِّ', 'يَمْدُدْ'], 'يَمدُد')).toBe('match')
  })

  test('reports a genuine vocalisation difference', () => {
    expect(compareForm(['يَصَمُّ'], 'يَصُمُّ')).toBe('mismatch')
  })

  test('skips pronouns Muṣarrif does not inflect', () => {
    expect(compareForm([], 'اُنكُتِبتُ')).toBe('skip')
  })

  test('skips pronouns ElixirFM does not return', () => {
    expect(compareForm(['كَتَبْتُ'], undefined)).toBe('skip')
  })
})

describe('toTag', () => {
  test('builds a perfective tag', () => {
    expect(toTag('active past', '3ms')).toBe('VP-A-3MS--')
  })

  test('builds an imperfective tag from mood and voice', () => {
    expect(toTag('active present jussive', '3fp')).toBe('VIJA-3FP--')
  })

  test('builds a passive imperfective tag', () => {
    expect(toTag('passive present indicative', '1s')).toBe('VIIP-1MS--')
  })

  test('omits the person position on an imperative', () => {
    expect(toTag('active imperative', '2fs')).toBe('VCJ---FS--')
  })

  test('has no tag for a pronoun the imperative does not inflect', () => {
    expect(toTag('active imperative', '3ms')).toBeUndefined()
  })
})

describe('fromTag', () => {
  test('reads a passive perfective tag', () => {
    expect(fromTag('VP-P-3MS--')).toEqual({ paradigm: 'passive past', pronounId: '3ms' })
  })

  test('reads a subjunctive tag', () => {
    expect(fromTag('VISA-2MP--')).toEqual({ paradigm: 'active present subjunctive', pronounId: '2mp' })
  })

  test('reads an imperative tag as second person', () => {
    expect(fromTag('VCJ---MD--')).toEqual({ paradigm: 'active imperative', pronounId: '2d' })
  })

  test('has no reading for the feminine first person ElixirFM inflects but Muṣarrif collapses', () => {
    expect(fromTag('VP-A-1FS--')).toBeUndefined()
  })

  test('has no reading for a nominal tag', () => {
    expect(fromTag('N---------')).toBeUndefined()
  })

  test('round-trips every tag it reads', () => {
    expect(fromTag(toTag('passive present jussive', '3fd') as string)).toEqual({
      paradigm: 'passive present jussive',
      pronounId: '3fd',
    })
  })
})

describe('resolveVerb', () => {
  test('exposes the citation form alongside the clip', async () => {
    expect(await resolveVerb(getVerbById('ktb-1')!)).toEqual(['111', '2', 'كَتَبَ'])
  })

  test('reads a quadriliteral class, which ElixirFM writes without the q Muṣarrif appends', async () => {
    expect(await resolveVerb(getVerbById('dHrj-4')!)).toEqual(['333', '4', 'اِدْحَرَجَّ'])
  })

  test('keeps the entry of a root ElixirFM writes with a shadda', async () => {
    server.use(http.post(ELIXIR_URL, () => HttpResponse.text(RESOLVE_HTML.replace('k t b كتب', 'm d d مدّ'))))

    expect(await resolveVerb(getVerbById('mdd-1')!)).toEqual(['111', '2', 'كَتَبَ'])
  })

  test('keeps the entry of a root ElixirFM spells with the other weak radical', async () => {
    server.use(http.post(ELIXIR_URL, () => HttpResponse.text(RESOLVE_HTML.replace('k t b كتب', 'ʿ y d عيد'))))

    expect(await resolveVerb(getVerbById('Ewd-1')!)).toEqual(['111', '2', 'كَتَبَ'])
  })

  test('drops a weak-radical entry another verb of the same form owns', async () => {
    server.use(http.post(ELIXIR_URL, () => HttpResponse.text(RESOLVE_HTML.replace('k t b كتب', 'ṣ y r صير'))))

    expect(await resolveVerb(getVerbById('Swr-1')!)).toBeUndefined()
  })

  test('prefers the entry whose root matches exactly', async () => {
    const weakFirst = `
<table cellspacing="0" class="lexeme">
  <tr>
    <td class="xtag" title="verb">V</td>
    <td class="orth" title="citation form">عَلَا</td>
    <td class="root" title="root of citation form">ʿ l w علو</td>
    <td class="class" title="derivational class">I</td>
    <td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(999,1)" title="inflect this lexeme">Inflect</a></td>
  </tr>
</table>
${RESOLVE_HTML.replace('k t b كتب', 'ʿ l y علي').replace('كَتَبَ</td>', 'عَلِيَ</td>')}`
    server.use(http.post(ELIXIR_URL, () => HttpResponse.text(weakFirst)))

    expect(await resolveVerb(getVerbById('Ely-1')!)).toEqual(['111', '2', 'عَلِيَ'])
  })

  test('drops a lexeme of another root that shares the form', async () => {
    const foreignFirst = `
<table cellspacing="0" class="lexeme">
  <tr>
    <td class="xtag" title="verb">V</td>
    <td class="orth" title="citation form">كَرَّ</td>
    <td class="root" title="root of citation form">k r r كرّ</td>
    <td class="class" title="derivational class">I</td>
    <td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(999,1)" title="inflect this lexeme">Inflect</a></td>
  </tr>
</table>
${RESOLVE_HTML}`
    server.use(http.post(ELIXIR_URL, () => HttpResponse.text(foreignFirst)))

    expect(await resolveVerb(getVerbById('ktb-1')!)).toEqual(['111', '2', 'كَتَبَ'])
  })

  test('picks the Form I lexeme whose imperfect carries the requested present vowel', async () => {
    const lexeme = (clip: string) => `
<table cellspacing="0" class="lexeme">
  <tr>
    <td class="xtag" title="verb">V</td>
    <td class="orth" title="citation form">قَدَر</td>
    <td class="root" title="root of citation form">q d r قدر</td>
    <td class="class" title="derivational class">I</td>
    <td class="button"><a href="index.fcgi?mode=inflect&amp;clip=${clip}" title="inflect this lexeme">Inflect</a></td>
  </tr>
</table>`
    const imperfect = (form: string) =>
      `<table cellspacing="0"><tr><td class="xtag" title="imperfective">VIIA-3MS--</td><td class="orth" title="inflected form">${form}</td></tr></table>`

    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const data = Object.fromEntries(new URLSearchParams(await request.text()).entries())
        if (data.mode === 'resolve') return HttpResponse.text(`${lexeme('(4926,1)')}${lexeme('(4926,6)')}`)
        return HttpResponse.text(imperfect(data.clip === '(4926,1)' ? 'يَقدُرُ' : 'يَقدَرُ'))
      }),
    )

    expect(await resolveVerb(getVerb('قدر', 1, 'a-u'))).toEqual(['4926', '1', 'قَدَر'])
    expect(await resolveVerb(getVerb('قدر', 1, 'a-a'))).toEqual(['4926', '6', 'قَدَر'])
  })
})

describe('isSameLexeme', () => {
  test('ignores the final case vowel', () => {
    expect(isSameLexeme('كَبَّر', 'كَبَّرَ')).toBe(true)
  })

  test('ignores omitted sukūn', () => {
    expect(isSameLexeme('أَكبَر', 'أَكْبَرَ')).toBe(true)
  })

  test('ignores both together', () => {
    expect(isSameLexeme('اِستَكبَر', 'اِسْتَكْبَرَ')).toBe(true)
  })

  test('ignores the case vowel on a doubled final radical', () => {
    expect(isSameLexeme('أَصَمّ', 'أَصَمَّ')).toBe(true)
  })

  test('ignores the case vowel on a geminate lemma', () => {
    expect(isSameLexeme('صَمّ', 'صَمَّ')).toBe(true)
  })

  test('reports a differing stem vowel', () => {
    expect(isSameLexeme('كَبَر', 'كَبُرَ')).toBe(false)
  })
})

describe('isSameVowelPattern', () => {
  test.each([
    { id: 'ktb-1', past: 'كَتَبتُ', present: 'أَكتُبُ', expected: true },
    { id: 'kfr-1-a-u', past: 'كَفَرتُ', present: 'أَكفِرُ', expected: false },
    { id: 'mss-1', past: 'مَسَستُ', present: 'أَمَسُّ', expected: false },
    { id: 'lbb-1-a-a', past: 'لَبَبتُ', present: 'أَلُبُّ', expected: false },
  ])('$id against ElixirFM $past / $present is the same verb: $expected', ({ id, past, present, expected }) => {
    const forms = new Map([
      [toTag('active past', '1s') as string, past],
      [toTag('active present indicative', '1s') as string, present],
    ])

    expect(isSameVowelPattern(getVerbById(id)!, forms)).toBe(expected)
  })
})

describe('resolveVerb fallback', () => {
  test('retries unvocalised when the vocalised lemma resolves to nothing', async () => {
    const requests: string[] = []
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const text = new URLSearchParams(await request.text()).get('text') ?? ''
        requests.push(text)
        return HttpResponse.text(text === 'كتب' ? RESOLVE_HTML : '<html></html>')
      }),
    )

    expect(await resolveVerb(getVerbById('ktb-1')!)).toEqual(['111', '2', 'كَتَبَ'])
    expect(requests).toEqual(['كَتَبَ', 'كتب'])
  })

  test('retries unvocalised when the vocalised lemma resolves to another form of the root', async () => {
    const requests: string[] = []
    const formIIOnly = RESOLVE_HTML.replace('>I<', '>II<').replace('كَتَبَ</td>', 'كَتَّبَ</td>')
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const text = new URLSearchParams(await request.text()).get('text') ?? ''
        requests.push(text)
        return HttpResponse.text(text === 'كتب' ? RESOLVE_HTML : formIIOnly)
      }),
    )

    expect(await resolveVerb(getVerbById('ktb-1')!)).toEqual(['111', '2', 'كَتَبَ'])
    expect(requests).toEqual(['كَتَبَ', 'كتب'])
  })

  test('keeps the shadda when unvocalising, so a geminate lemma stays two radicals and a shadda', async () => {
    const requests: string[] = []
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const text = new URLSearchParams(await request.text()).get('text') ?? ''
        requests.push(text)
        return HttpResponse.text('<html></html>')
      }),
    )

    expect(await resolveVerb(getVerbById('mdd-1')!)).toBeUndefined()
    expect(requests).toEqual(['مَدَّ', 'مدّ'])
  })
})

const LOOKUP_HTML = `
<table cellspacing="0" class="lexeme"><tbody><tr>
<td class="xtag" title="verb">V</td>
<td class="phon" title="citation form">katab</td>
<td class="orth" title="citation form">كَتَب</td>
<td class="morphs" title="morphs of citation form">FaCaL</td>
<td class="class" title="derivational class">I</td>
<td class="reflex" title="lexical reference">"write", "inscribe"</td>
<td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(1,1)">Inflect</a></td>
</tr></tbody></table>
<table cellspacing="0" class="lexeme"><tbody><tr>
<td class="xtag" title="verb">V</td>
<td class="phon" title="citation form">kātab</td>
<td class="orth" title="citation form">كَاتَب</td>
<td class="morphs" title="morphs of citation form">FāCaL</td>
<td class="class" title="derivational class">III</td>
<td class="reflex" title="lexical reference">"correspond with"</td>
<td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(1,7)">Inflect</a></td>
</tr></tbody></table>
<table cellspacing="0" class="lexeme"><tbody><tr>
<td class="xtag" title="noun">N</td>
<td class="phon" title="citation form">kitāb</td>
<td class="orth" title="citation form">كِتَاب</td>
<td class="morphs" title="morphs of citation form">FiCāL</td>
<td class="class" title="derivational class"></td>
<td class="reflex" title="lexical reference">"book"</td>
<td class="button"><a href="index.fcgi?mode=inflect&amp;clip=(1,32)">Inflect</a></td>
</tr></tbody></table>
`

describe('lookupRoot', () => {
  test('parses every lexicon entry nested under the root, verbs and nominals alike', async () => {
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        const data = Object.fromEntries(new URLSearchParams(await request.text()).entries())
        expect(data.mode).toBe('lookup')
        return new HttpResponse(LOOKUP_HTML, { status: 200 })
      }),
    )

    expect(await lookupRoot('كتب')).toEqual([
      { pos: 'V', phon: 'katab', orth: 'كَتَب', pattern: 'FaCaL', formClass: 'I', glosses: ['write', 'inscribe'] },
      { pos: 'V', phon: 'kātab', orth: 'كَاتَب', pattern: 'FāCaL', formClass: 'III', glosses: ['correspond with'] },
      { pos: 'N', phon: 'kitāb', orth: 'كِتَاب', pattern: 'FiCāL', formClass: '', glosses: ['book'] },
    ])
  })

  test('sends the root as space-separated radicals', async () => {
    let sentText = ''
    server.use(
      http.post(ELIXIR_URL, async ({ request }) => {
        sentText = new URLSearchParams(await request.text()).get('text') ?? ''
        return new HttpResponse(LOOKUP_HTML, { status: 200 })
      }),
    )

    await lookupRoot('محق')

    expect(sentText).toBe('م ح ق')
  })
})
