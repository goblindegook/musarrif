import { useMemo } from 'react'
import { SectionList, StyleSheet, Text, View } from 'react-native'
import { analyse, normalizeQuery, type Reading } from '../../../../../src/paradigms/analyser'
import { search } from '../../../../../src/paradigms/search'
import type { DiacriticsPreference } from '../../../../../src/paradigms/tokens'
import type { DisplayVerb } from '../../../../../src/paradigms/verb-types'
import { Heading } from '../../components/Heading'
import { getCopy, type Language } from '../../i18n/copy'
import { useThemeTokens } from '../../theme/tokens'
import { VerbRow } from '../verb/VerbRow'
import { DEFAULT_FILTERS, type FilterState, filterVerbs } from './filter-model'

interface VerbListProps {
  language?: Language
  query?: string
  favouriteVerbIDs?: ReadonlySet<string>
  filters?: FilterState
  diacriticsPreference?: DiacriticsPreference
  topInset?: number
  bottomInset?: number
  onSelect: (verb: DisplayVerb, reading?: Reading) => void
}

interface Row {
  key: string
  verb: DisplayVerb
  reading?: Reading
}

interface Section {
  title?: string
  data: Row[]
}

// Covers the longest reading list a bare form produces plus the verbs below it; SectionList virtualizes the rest.
const INITIAL_ROWS = 60

export function VerbList({
  language = 'en',
  query = '',
  favouriteVerbIDs = new Set<string>(),
  filters = DEFAULT_FILTERS,
  diacriticsPreference = 'all',
  topInset,
  bottomInset,
  onSelect,
}: VerbListProps) {
  const theme = useThemeTokens()
  const { t, gloss } = getCopy(language)
  const queryLength = normalizeQuery(query).length
  const matches = useMemo(
    () => new Set(search(query, { language, gloss }).map((verb) => verb.id)),
    [language, query, gloss],
  )
  const filtered = useMemo(() => filterVerbs(filters, favouriteVerbIDs), [favouriteVerbIDs, filters])
  const sections = useMemo(() => {
    const verbRows: Row[] = filtered.filter((verb) => matches.has(verb.id)).map((verb) => ({ key: verb.id, verb }))
    // An empty section still counts as list content, which would hide the empty state.
    if (queryLength === 0) return verbRows.length > 0 ? [{ data: verbRows }] : []

    // Each section follows the sort through the verb's position; analyse order holds within a verb.
    const position = new Map(filtered.map((verb, index) => [verb.id, index]))
    const readingRows: Row[] = analyse(query)
      .filter((reading) => position.has(reading.verb.id))
      .toSorted((a, b) => (position.get(a.verb.id) ?? 0) - (position.get(b.verb.id) ?? 0))
      .map((reading, index) => ({
        key: `${reading.verb.id}-${reading.paradigm}-${reading.pronoun ?? 'n'}-${index}`,
        verb: reading.verb,
        reading,
      }))
    return [
      { title: t('search.matchingForms'), data: readingRows },
      { title: t('search.verbs'), data: verbRows },
    ].filter((section) => section.data.length > 0)
  }, [filtered, matches, query, queryLength, t])
  return (
    <SectionList<Row, Section>
      contentContainerStyle={[
        styles.listContent,
        topInset == null ? null : { paddingTop: topInset },
        bottomInset == null ? null : { paddingBottom: bottomInset },
      ]}
      contentInsetAdjustmentBehavior={topInset == null ? 'automatic' : 'never'}
      sections={sections}
      testID="verb-results"
      initialNumToRender={INITIAL_ROWS}
      keyExtractor={(row) => row.key}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={<Text style={[styles.empty, { color: theme.inkSecondary }]}>{t('search.noResults')}</Text>}
      renderSectionHeader={({ section }) =>
        section.title ? (
          <View style={[styles.sectionHeader, { backgroundColor: theme.background }]}>
            <Heading>{section.title}</Heading>
          </View>
        ) : null
      }
      style={[styles.scrollList, { backgroundColor: theme.background }]}
      renderItem={({ item, index, section }) => (
        <VerbRow
          diacriticsPreference={diacriticsPreference}
          language={language}
          onPress={onSelect}
          reading={item.reading}
          showDivider={index < section.data.length - 1}
          testID={item.reading ? 'reading-row' : 'verb-row'}
          verb={item.verb}
        />
      )}
    />
  )
}

const styles = StyleSheet.create({
  empty: { fontSize: 16, padding: 12 },
  listContent: { gap: 0, paddingBottom: 24, paddingHorizontal: 16, paddingTop: 12 },
  scrollList: { flex: 1 },
  sectionHeader: { paddingBottom: 4, paddingTop: 12 },
})
