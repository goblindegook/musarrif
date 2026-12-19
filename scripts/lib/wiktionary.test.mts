import { HttpResponse, http } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest'
import { getVerb, getVerbById } from '../../src/paradigms/verbs'
import { fetchParadigms, fetchRootNote } from './wiktionary.mts'

const WIKTIONARY_HTML = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>كَتَبَ</strong></i> (I, sound)</caption>
<tbody>
<tr>
<th colspan="6">verbal noun</th>
<td colspan="7"><span class="Arab">كِتَابَة</span>, <span class="Arab">كَتْب</span>, <span class="Arab">كِتَاب</span></td>
</tr>
<tr>
<th colspan="6">active participle</th>
<td colspan="7"><span class="Arab">كَاتِب</span></td>
</tr>
<tr>
<th colspan="6">passive participle</th>
<td colspan="7"><span class="Arab">مَكْتُوب</span></td>
</tr>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr><th colspan="2"></th><th colspan="3">singular</th><th rowspan="12" class="separator"></th><th colspan="3">dual</th><th rowspan="12" class="separator"></th><th colspan="3">plural</th></tr>
<tr><th colspan="2"></th><th>1st</th><th>2nd</th><th>3rd</th><th>1st</th><th>2nd</th><th>3rd</th><th>1st</th><th>2nd</th><th>3rd</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">كَتَبْتُ</span></td>
<td><span class="Arab">كَتَبْتَ</span></td>
<td><span class="Arab">كَتَبَ</span></td>
<td rowspan="2"><span class="Arab">كَتَبْنَا</span></td>
<td rowspan="2"><span class="Arab">كَتَبْتُمَا</span></td>
<td><span class="Arab">كَتَبَا</span></td>
<td rowspan="2"><span class="Arab">كَتَبْنَا</span></td>
<td><span class="Arab">كَتَبْتُمْ</span></td>
<td><span class="Arab">كَتَبُوا</span></td>
</tr>
<tr>
<th class="secondary">f</th>
<td><span class="Arab">كَتَبْتِ</span></td>
<td><span class="Arab">كَتَبَتْ</span></td>
<td><span class="Arab">كَتَبَتَا</span></td>
<td><span class="Arab">كَتَبْتُنَّ</span></td>
<td><span class="Arab">كَتَبْنَ</span></td>
</tr>
<tr>
<th rowspan="2">imperative</th>
<th class="secondary">m</th>
<td rowspan="2"></td>
<td><span class="Arab">اُكْتُبْ</span></td>
<td rowspan="2"></td>
<td rowspan="2"></td>
<td rowspan="2"><span class="Arab">اُكْتُبَا</span></td>
<td rowspan="2"></td>
<td rowspan="2"></td>
<td><span class="Arab">اُكْتُبُوا</span></td>
<td rowspan="2"></td>
</tr>
<tr>
<th class="secondary">f</th>
<td><span class="Arab">اُكْتُبِي</span></td>
<td><span class="Arab">اُكْتُبْنَ</span></td>
</tr>
<tr><th colspan="12" class="outer">passive voice</th></tr>
<tr><th colspan="2"></th><th colspan="3">singular</th><th rowspan="10" class="separator"></th><th colspan="3">dual</th><th rowspan="10" class="separator"></th><th colspan="3">plural</th></tr>
<tr><th colspan="2"></th><th>1st</th><th>2nd</th><th>3rd</th><th>1st</th><th>2nd</th><th>3rd</th><th>1st</th><th>2nd</th><th>3rd</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">كُتِبْتُ</span></td>
<td><span class="Arab">كُتِبْتَ</span></td>
<td><span class="Arab">كُتِبَ</span></td>
<td rowspan="2"><span class="Arab">كُتِبْنَا</span></td>
<td rowspan="2"><span class="Arab">كُتِبْتُمَا</span></td>
<td><span class="Arab">كُتِبَا</span></td>
<td rowspan="2"><span class="Arab">كُتِبْنَا</span></td>
<td><span class="Arab">كُتِبْتُمْ</span></td>
<td><span class="Arab">كُتِبُوا</span></td>
</tr>
<tr>
<th class="secondary">f</th>
<td><span class="Arab">كُتِبْتِ</span></td>
<td><span class="Arab">كُتِبَتْ</span></td>
<td><span class="Arab">كُتِبَتَا</span></td>
<td><span class="Arab">كُتِبْتُنَّ</span></td>
<td><span class="Arab">كُتِبْنَ</span></td>
</tr>
</tbody>
</table>
</div>
<div class="mw-heading mw-heading2"><h2 id="Chadian_Arabic">Chadian Arabic</h2></div>
`

let requestUrl = ''
let requestHeaders:
  | {
      accept: string | null
      acceptLanguage: string | null
      userAgent: string | null
    }
  | undefined

const server = setupServer(
  http.get('https://en.wiktionary.org/wiki/:title', ({ request }) => {
    requestUrl = request.url
    requestHeaders = {
      accept: request.headers.get('accept'),
      acceptLanguage: request.headers.get('accept-language'),
      userAgent: request.headers.get('user-agent'),
    }

    return new HttpResponse(WIKTIONARY_HTML, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
      status: 200,
    })
  }),
)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  requestUrl = ''
  requestHeaders = undefined
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})

describe('fetchParadigms', () => {
  test('fetches and parses nominals and paradigms for the requested lemma', async () => {
    const parsed = await fetchParadigms(getVerbById('ktb-1')!)

    expect(parsed.nominals).toEqual({
      activeParticiple: 'كَاتِب',
      masdar: ['كِتَابَة', 'كَتْب', 'كِتَاب'],
      passiveParticiple: 'مَكْتُوب',
    })

    expect(parsed.paradigms['active past']).toEqual({
      '1s': ['كَتَبْتُ'],
      '1p': ['كَتَبْنَا'],
      '2ms': ['كَتَبْتَ'],
      '2fs': ['كَتَبْتِ'],
      '2d': ['كَتَبْتُمَا'],
      '2mp': ['كَتَبْتُمْ'],
      '2fp': ['كَتَبْتُنَّ'],
      '3ms': ['كَتَبَ'],
      '3fs': ['كَتَبَتْ'],
      '3md': ['كَتَبَا'],
      '3fd': ['كَتَبَتَا'],
      '3mp': ['كَتَبُوا'],
      '3fp': ['كَتَبْنَ'],
    })

    expect(parsed.paradigms['active imperative']).toEqual({
      '2ms': ['اُكْتُبْ'],
      '2fs': ['اُكْتُبِي'],
      '2d': ['اُكْتُبَا'],
      '2mp': ['اُكْتُبُوا'],
      '2fp': ['اُكْتُبْنَ'],
    })

    expect(parsed.paradigms['passive past']).toEqual({
      '1s': ['كُتِبْتُ'],
      '1p': ['كُتِبْنَا'],
      '2ms': ['كُتِبْتَ'],
      '2fs': ['كُتِبْتِ'],
      '2d': ['كُتِبْتُمَا'],
      '2mp': ['كُتِبْتُمْ'],
      '2fp': ['كُتِبْتُنَّ'],
      '3ms': ['كُتِبَ'],
      '3fs': ['كُتِبَتْ'],
      '3md': ['كُتِبَا'],
      '3fd': ['كُتِبَتَا'],
      '3mp': ['كُتِبُوا'],
      '3fp': ['كُتِبْنَ'],
    })

    expect(requestUrl).toBe('https://en.wiktionary.org/wiki/%D9%83%D8%AA%D8%A8')
    expect(requestHeaders).toEqual({
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      acceptLanguage: 'en',
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36',
    })
  })

  test('reads the prepositions marked in the definitions above the matched conjugation table', async () => {
    const definitions = `
<ol>
<li>to write [<i>with</i> <b class="Arab" lang="ar"><a href="/wiki/على">عَلَى</a></b> <span class="tr Latn">ʕalā</span>]</li>
<li>to correspond [<i>with</i> <b class="Arab" lang="ar"><a href="/wiki/إلى">إِلَى</a></b>] about (<i class="Arab mention" lang="ar">بِـ</i>)</li>
<li>to inscribe [<i>with</i> <b class="Arab" lang="ar">عَلَى</b>]</li>
</ol>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>`
    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(
          WIKTIONARY_HTML.replace(
            '<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>',
            definitions,
          ),
          { headers: { 'content-type': 'text/html; charset=utf-8' }, status: 200 },
        )
      }),
    )

    const parsed = await fetchParadigms(getVerbById('ktb-1')!)

    expect(parsed.prepositions).toEqual(['EalaY', '<ilaY', 'bi'])
  })

  test('finds conjugation tables when heading level is h4', async () => {
    const htmlWithH4 = WIKTIONARY_HTML.replace(
      '<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>',
      '<div class="mw-heading mw-heading4"><h4 id="Conjugation">Conjugation</h4></div>',
    )

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(htmlWithH4, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerbById('ktb-1')!)
    expect(parsed.paradigms['active past']?.['3ms']).toEqual(['كَتَبَ'])
  })

  test('picks the table matching the requested form when a page has multiple conjugation tables for the same lemma', async () => {
    const formIIICaption =
      '<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>آتَى</strong></i> (III, final-weak)</caption>'
    const formIVCaption =
      '<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>آتَى</strong></i> (IV, final-weak)</caption>'

    const twoTableHtml = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
${formIIICaption}
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">آتَيْتُ (III)</span></td>
<td><span class="Arab">آتَيْتَ</span></td>
<td><span class="Arab">آتَى</span></td>
</tr>
</tbody>
</table>
</div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation_2">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
${formIVCaption}
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">آتَيْتُ (IV)</span></td>
<td><span class="Arab">آتَيْتَ</span></td>
<td><span class="Arab">آتَى</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(twoTableHtml, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const formIII = await fetchParadigms(getVerbById("'ty-3")!)
    expect(formIII.paradigms['active past']?.['1s']).toEqual(['آتَيْتُ (III)'])

    const formIV = await fetchParadigms(getVerbById("'ty-4")!)
    expect(formIV.paradigms['active past']?.['1s']).toEqual(['آتَيْتُ (IV)'])
  })

  test('picks the Form I table whose caption declares the requested vowel pattern', async () => {
    const twoPatternHtml = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>قَدَرَ</strong></i> (I, sound, a ~ i)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">non-past (imperfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">أَقْدِرُ</span></td>
<td><span class="Arab">تَقْدِرُ</span></td>
<td><span class="Arab">يَقْدِرُ</span></td>
</tr>
</tbody>
</table>
</div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation_2">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>قَدَرَ</strong></i> (I, sound, a ~ u)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">non-past (imperfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">أَقْدُرُ</span></td>
<td><span class="Arab">تَقْدُرُ</span></td>
<td><span class="Arab">يَقْدُرُ</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(twoPatternHtml, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const patternAU = await fetchParadigms(getVerb('قدر', 1, 'a-u'))
    expect(patternAU.paradigms['active present indicative']?.['3ms']).toEqual(['يَقْدُرُ'])

    const patternAI = await fetchParadigms(getVerb('قدر', 1, 'a-i'))
    expect(patternAI.paradigms['active present indicative']?.['3ms']).toEqual(['يَقْدِرُ'])
  })

  test('finds every conjugation table under one heading, not only the first', async () => {
    const sharedHeadingHtml = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>ضَرِطَ</strong></i> (I, sound, i ~ a)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">non-past (imperfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">أَضْرَطُ</span></td>
<td><span class="Arab">تَضْرَطُ</span></td>
<td><span class="Arab">يَضْرَطُ</span></td>
</tr>
</tbody>
</table>
</div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>ضَرَطَ</strong></i> (I, sound, a ~ i)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">non-past (imperfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">أَضْرِطُ</span></td>
<td><span class="Arab">تَضْرِطُ</span></td>
<td><span class="Arab">يَضْرِطُ</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(sharedHeadingHtml, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerb('ضرط', 1, 'a-i'))
    expect(parsed.paradigms['active present indicative']?.['3ms']).toEqual(['يَضْرِطُ'])
  })

  test('matches quadriliteral form captions labelled with a trailing "q" (e.g. "Iq")', async () => {
    const html = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>وَسْوَسَ</strong></i> (Iq, sound)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">وَسْوَسْتُ</span></td>
<td><span class="Arab">وَسْوَسْتَ</span></td>
<td><span class="Arab">وَسْوَسَ</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(html, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerbById('wsws-1')!)

    expect(parsed.paradigms['active past']?.['3ms']).toEqual(['وَسْوَسَ'])
  })

  test.each([
    { header: 'past indicative<br>(perfect)', tense: 'past', active: 'كَتَبَ', passive: 'كُتِبَ' },
    { header: 'non-past indicative<br>(imperfect)', tense: 'present indicative', active: 'يَكْتُبُ', passive: 'يُكْتَبُ' },
  ])('reads the "$header" row in both voices as $tense', async ({ header, tense, active, passive }) => {
    const row = (word: string) => `
<tr>
<th rowspan="2">${header}</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">x</span></td>
<td><span class="Arab">y</span></td>
<td><span class="Arab">${word}</span></td>
</tr>`
    const html = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>كَتَبَ</strong></i> (I, sound, full passive)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>${row(active)}
<tr><th colspan="12" class="outer">passive voice</th></tr>${row(passive)}
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(html, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerbById('ktb-1')!)

    expect(parsed.paradigms[`active ${tense}` as 'active past']?.['3ms']).toEqual([active])
    expect(parsed.paradigms[`passive ${tense}` as 'passive past']?.['3ms']).toEqual([passive])
  })

  test.each([
    { vowels: 'a-u', past: 'كَفَرَ', present: 'يَكْفُرُ' },
    { vowels: 'a-i', past: 'كَفَرَ', present: 'يَكْفِرُ' },
  ] as const)('reads $vowels from a caption listing several imperfect vowels', async ({ vowels, past, present }) => {
    const html = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>كَفَرَ</strong></i> (I, sound, a ~ u/i, full passive)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">كَفَرْتُ</span></td>
<td><span class="Arab">كَفَرْتَ</span></td>
<td><span class="Arab">كَفَرَ</span></td>
</tr>
<tr>
<th rowspan="2">non-past (imperfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">أَكْفُرُ</span>, <span class="Arab">أَكْفِرُ</span></td>
<td><span class="Arab">تَكْفُرُ</span>, <span class="Arab">تَكْفِرُ</span></td>
<td><span class="Arab">يَكْفُرُ</span>, <span class="Arab">يَكْفِرُ</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(html, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerb('كفر', 1, vowels))
    expect(parsed.paradigms['active past']?.['3ms']).toEqual([past])
    expect(parsed.paradigms['active present indicative']?.['3ms']).toEqual([present])
  })

  test.each([
    { vowels: 'i-a', past: 'أَهِلَ', present: 'يَأْهَلُ' },
    { vowels: 'a-a', past: 'أَهَلَ', present: 'يَأْهَلُ' },
  ] as const)('reads $vowels from a caption listing several perfect vowels', async ({ vowels, past, present }) => {
    const html = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>أَهِلَ</strong></i>, <i class="Arab mention" lang="ar"><strong>أَهَلَ</strong></i> (I, sound, i/a ~ a, full passive)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">أَهِلْتُ</span>, <span class="Arab">أَهَلْتُ</span></td>
<td><span class="Arab">أَهِلْتَ</span>, <span class="Arab">أَهَلْتَ</span></td>
<td><span class="Arab">أَهِلَ</span>, <span class="Arab">أَهَلَ</span></td>
</tr>
<tr>
<th rowspan="2">non-past (imperfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">آهَلُ</span></td>
<td><span class="Arab">تَأْهَلُ</span></td>
<td><span class="Arab">يَأْهَلُ</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(html, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerb('ءهل', 1, vowels))
    expect(parsed.paradigms['active past']?.['3ms']).toEqual([past])
    expect(parsed.paradigms['active present indicative']?.['3ms']).toEqual([present])
  })

  test('captures multiple alternative forms in a single cell as an array', async () => {
    const html = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>كَتَبَ</strong></i> (I, sound)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">jussive</th>
<th class="secondary">m</th>
<td rowspan="2"></td>
<td><span class="Arab">تَكْتُبْ</span></td>
<td><span class="Arab">يَكْتُبْ</span>, <span class="Arab">يَكْتُبِ</span>, <span class="Arab">يَكْتُبِي</span></td>
</tr>
</tbody>
</table>
</div>
`

    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse(html, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
          status: 200,
        })
      }),
    )

    const parsed = await fetchParadigms(getVerbById('ktb-1')!)

    expect(parsed.paradigms['active present jussive']?.['3ms']).toEqual(['يَكْتُبْ', 'يَكْتُبِ', 'يَكْتُبِي'])
    expect(parsed.paradigms['active present jussive']?.['2ms']).toEqual(['تَكْتُبْ'])
  })

  test('falls back to the root page when the lemma page has no table for the requested verb', async () => {
    const lemmaPageHtml = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>خَارَ</strong></i> (I, hollow, a ~ u, no passive)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">خُرْتُ</span></td>
<td><span class="Arab">خُرْتَ</span></td>
<td><span class="Arab">خَارَ</span></td>
</tr>
</tbody>
</table>
</div>
`
    const rootPageHtml = `
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading5"><h5 id="Conjugation">Conjugation</h5></div>
<div class="inflection-table-wrapper" data-toggle-category="conjugation">
<table class="inflection-table">
<caption class="inflection-table-title">Conjugation of <i class="Arab mention" lang="ar"><strong>خَوِرَ</strong></i> (I, sound, i ~ a, no passive)</caption>
<tbody>
<tr><th colspan="12" class="outer">active voice</th></tr>
<tr>
<th rowspan="2">past (perfect) indicative</th>
<th class="secondary">m</th>
<td rowspan="2"><span class="Arab">خَوِرْتُ</span></td>
<td><span class="Arab">خَوِرْتَ</span></td>
<td><span class="Arab">خَوِرَ</span></td>
</tr>
</tbody>
</table>
</div>
`
    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', ({ request }) => {
        const html = request.url.endsWith(encodeURIComponent('خور')) ? rootPageHtml : lemmaPageHtml
        return new HttpResponse(html, { headers: { 'content-type': 'text/html; charset=utf-8' }, status: 200 })
      }),
    )

    const parsed = await fetchParadigms({ ...getVerb('خور', 1, 'i-a'), lemma: 'خَارَ' })

    expect(parsed.paradigms['active past']?.['1s']).toEqual(['خَوِرْتُ'])
  })

  test('throws the HTTP status when Wiktionary rejects the request', async () => {
    server.use(
      http.get('https://en.wiktionary.org/wiki/:title', () => {
        return new HttpResponse('too many requests', { status: 429 })
      }),
    )

    await expect(fetchParadigms(getVerbById('ktb-1')!)).rejects.toThrow(
      'Failed to fetch Wiktionary page (429): https://en.wiktionary.org/wiki/%D9%83%D8%AA%D8%A8',
    )
  })
})

const ROOT_APPENDIX_HTML = `
<div id="mw-content-text" class="mw-body-content">
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading3"><h3 id="Root">Root</h3></div>
<p><span class="headword-line"><strong class="Arab headword" lang="ar">ش ب ب</strong> (<span lang="ar-Latn" class="headword-tr tr Latn" dir="ltr">š b b</span>)</span></p>
<ol><li>related to being <a href="/wiki/raise" title="raise">raised</a></li></ol>
<div class="mw-heading mw-heading4"><h4 id="Derived_terms">Derived terms</h4></div>
<ul>
<li><b><a href="/wiki/Appendix:Arabic_verbs#Form_I" title="Appendix:Arabic verbs">Form I</a></b>: <span class="Arab" lang="ar"><a href="/wiki/%D8%B4%D8%A8" title="شب">شَبَّ</a></span> <span class="mention-gloss-paren annotation-paren">(</span><span lang="ar-Latn" class="tr Latn">šabba</span>, <span class="mention-gloss-double-quote">“</span><span class="mention-gloss">to become a <a href="/wiki/young_man" title="young man">young man</a>, to <a href="/wiki/grow_up" title="grow up">grow up</a></span><span class="mention-gloss-double-quote">”</span><span class="mention-gloss-paren annotation-paren">)</span>
<ul><li>Verbal noun: <span class="Arab" lang="ar">شَبَاب</span> <span class="mention-gloss-paren annotation-paren">(</span><span lang="ar-Latn" class="tr Latn">šabāb</span><span class="mention-gloss-paren annotation-paren">)</span></li></ul>
</li>
<li><b><a href="/wiki/Appendix:Arabic_verbs#Form_X" title="Appendix:Arabic verbs">Form X</a></b>: <span class="Arab" lang="ar"><a href="/wiki/%D8%A7%D8%B3%D8%AA%D8%B4%D8%A8" title="استشب">اِسْتَشَبَّ</a></span> <span class="mention-gloss-paren annotation-paren">(</span><span lang="ar-Latn" class="tr Latn">istašabba</span><span class="mention-gloss-paren annotation-paren">)</span>
<ul><li>Verbal noun: <span class="Arab" lang="ar">اِسْتِشْبَاب</span></li></ul>
</li>
</ul>
</div>
`

const ROOT_APPENDIX_WITHOUT_NOTE_HTML = `
<div id="mw-content-text" class="mw-body-content">
<div class="mw-heading mw-heading2"><h2 id="Arabic">Arabic</h2></div>
<div class="mw-heading mw-heading3"><h3 id="Root">Root</h3></div>
<p><span class="headword-line"><strong class="Arab headword" lang="ar">و ح ش</strong> (<span lang="ar-Latn" class="headword-tr tr Latn" dir="ltr">w ḥ š</span>)</span></p>
<div class="mw-heading mw-heading4"><h4 id="Derived_terms">Derived terms</h4></div>
<ul><li>استوحش</li></ul>
</div>
`

describe('fetchRootNote', () => {
  test('extracts the root note and every Form entry with its inline gloss when present', async () => {
    server.use(
      http.get(/^https:\/\/en\.wiktionary\.org\/wiki\//, () => new HttpResponse(ROOT_APPENDIX_HTML, { status: 200 })),
    )

    expect(await fetchRootNote('شبب')).toEqual({
      note: 'related to being raised',
      forms: [
        { roman: 'I', arabic: 'شَبَّ', translit: 'šabba', gloss: 'to become a young man, to grow up' },
        { roman: 'X', arabic: 'اِسْتَشَبَّ', translit: 'istašabba', gloss: undefined },
      ],
    })
  })

  test('leaves the note undefined when the appendix page has none', async () => {
    server.use(
      http.get(
        /^https:\/\/en\.wiktionary\.org\/wiki\//,
        () => new HttpResponse(ROOT_APPENDIX_WITHOUT_NOTE_HTML, { status: 200 }),
      ),
    )

    expect((await fetchRootNote('وحش')).note).toBeUndefined()
  })

  test('requests the appendix page with each radical percent-encoded and underscore-joined', async () => {
    server.use(
      http.get(/^https:\/\/en\.wiktionary\.org\/wiki\//, ({ request }) => {
        requestUrl = request.url
        return new HttpResponse(ROOT_APPENDIX_HTML, { status: 200 })
      }),
    )

    await fetchRootNote('محق')

    expect(requestUrl).toBe('https://en.wiktionary.org/wiki/Appendix:Arabic_roots/%D9%85_%D8%AD_%D9%82')
  })
})
