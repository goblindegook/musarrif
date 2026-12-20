import { SymbolView } from 'expo-symbols'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { localizedParadigm, localizedPronoun } from '../../../../../src/localization'
import type { Reading } from '../../../../../src/paradigms/analyser'
import { formIVowelPattern } from '../../../../../src/paradigms/form-i-vowels'
import { applyDiacriticsPreference, type DiacriticsPreference } from '../../../../../src/paradigms/tokens'
import type { DisplayVerb } from '../../../../../src/paradigms/verb-types'
import { formatFormLabel, isTriliteralFormIDisplayVerb } from '../../../../../src/paradigms/verbs'
import { ArabicText } from '../../components/ArabicText'
import { getCopy, type Language } from '../../i18n/copy'
import { getLocaleDirection } from '../../i18n/direction'
import { useThemeTokens } from '../../theme/tokens'

export function VerbRow({
  diacriticsPreference,
  includeIdInLabel = false,
  language,
  onPress,
  reading,
  showDivider = true,
  testID,
  verb,
}: {
  diacriticsPreference: DiacriticsPreference
  includeIdInLabel?: boolean
  language: Language
  onPress: (verb: DisplayVerb, reading?: Reading) => void
  reading?: Reading
  showDivider?: boolean
  testID?: string
  verb: DisplayVerb
}) {
  const theme = useThemeTokens()
  const { t, gloss } = getCopy(language)
  const rtl = getLocaleDirection(language) === 'rtl'
  const lemma = applyDiacriticsPreference(verb.lemma, diacriticsPreference)
  const form = formatFormLabel(verb.form, verb.root.text)
  const vowelPattern = isTriliteralFormIDisplayVerb(verb) ? formIVowelPattern(verb) : undefined
  const verbGloss = language === 'ar' ? undefined : gloss(verb.id)
  const tense = reading && localizedParadigm(t, reading.paradigm)
  const pronounLabel = reading?.pronoun && localizedPronoun(t, reading.pronoun, true)

  return (
    <Pressable
      accessibilityLabel={[
        lemma,
        t('meta.form.withNumber', { form }),
        vowelPattern,
        verbGloss,
        tense,
        pronounLabel,
        includeIdInLabel ? verb.id : null,
      ]
        .filter(Boolean)
        .join(', ')}
      accessibilityRole="button"
      onPress={() => (reading ? onPress(verb, reading) : onPress(verb))}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceSecondary : 'transparent',
          borderBottomWidth: showDivider ? StyleSheet.hairlineWidth : 0,
          borderColor: theme.border,
          flexDirection: rtl ? 'row-reverse' : 'row',
        },
      ]}
      testID={testID}
    >
      <View
        style={[
          styles.formMeta,
          { flexDirection: rtl ? 'row-reverse' : 'row', paddingLeft: rtl ? 0 : 8, paddingRight: rtl ? 8 : 0 },
        ]}
      >
        {verb.synthetic ? <Text style={{ color: theme.inkMuted, fontSize: 13 }}>*</Text> : null}
        <Text allowFontScaling style={[styles.formLabel, { color: theme.inkSecondary }]}>
          {form}
        </Text>
        {vowelPattern ? (
          <ArabicText allowFontScaling style={[styles.vowelPattern, { color: theme.inkSecondary }]}>
            {vowelPattern}
          </ArabicText>
        ) : null}
      </View>
      <View style={[styles.label, { alignItems: rtl ? 'flex-start' : 'flex-end' }]}>
        <ArabicText allowFontScaling style={styles.lemma}>
          {lemma}
        </ArabicText>
        {reading ? (
          <Text allowFontScaling style={[styles.gloss, { color: theme.ink }]}>
            {verbGloss}
            <Text style={{ color: theme.inkMuted }}>
              {verbGloss ? ' · ' : ''}
              <Text style={styles.tense}>{tense}</Text>
              {pronounLabel ? ` · ${pronounLabel}` : ''}
            </Text>
          </Text>
        ) : verbGloss ? (
          <Text allowFontScaling style={[styles.gloss, { color: theme.inkSecondary }]}>
            {verbGloss}
          </Text>
        ) : null}
      </View>
      <SymbolView
        name={rtl ? 'chevron.left' : 'chevron.right'}
        size={14}
        tintColor={theme.inkMuted}
        type="monochrome"
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  formLabel: { fontSize: 16, fontWeight: '500' },
  formMeta: { alignItems: 'center', gap: 16 },
  gloss: { fontSize: 15 },
  label: { flex: 1, gap: 2 },
  lemma: { fontSize: 25 },
  row: { alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 },
  tense: { textTransform: 'lowercase' },
  vowelPattern: { fontSize: 21, lineHeight: 28, textAlign: 'left', writingDirection: 'ltr' },
})
