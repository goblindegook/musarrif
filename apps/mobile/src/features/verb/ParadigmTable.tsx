import { Pressable, StyleSheet, Text, View } from 'react-native'
import { localizedPronoun } from '../../../../../src/localization'
import { conjugate } from '../../../../../src/paradigms/conjugation'
import type { PronounId } from '../../../../../src/paradigms/pronouns'
import { ARABIC_PRONOUNS, PRONOUN_IDS } from '../../../../../src/paradigms/pronouns'
import type { VerbTense } from '../../../../../src/paradigms/tense'
import type { DiacriticsPreference } from '../../../../../src/paradigms/tokens'
import { applyDiacriticsPreference } from '../../../../../src/paradigms/tokens'
import type { DisplayVerb } from '../../../../../src/paradigms/verb-types'
import { ArabicText } from '../../components/ArabicText'
import { InfoIcon } from '../../components/InfoIcon'
import { getCopy, type Language } from '../../i18n/copy'
import { useThemeTokens } from '../../theme/tokens'

interface ParadigmTableProps {
  verb: DisplayVerb
  tense: VerbTense
  diacriticsPreference: DiacriticsPreference
  language: Language
  highlightedPronoun?: PronounId
  onExplain: (pronoun: PronounId, arabic: string) => void
  onActions: (arabic: string, point: { x: number; y: number }) => void
}

export function ParadigmTable({
  verb,
  tense,
  diacriticsPreference,
  language,
  highlightedPronoun,
  onExplain,
  onActions,
}: ParadigmTableProps) {
  const theme = useThemeTokens()
  const { t } = getCopy(language)
  const forms = conjugate(verb, tense)
  const shown = PRONOUN_IDS.filter((pronoun) => forms[pronoun].length > 0)

  return (
    <View accessibilityLabel={t('verb.table')} accessibilityRole="list">
      {shown.map((pronoun, index) => {
        const [canonical, ...others] = forms[pronoun]
        const arabic = String(canonical)
        const displayed = applyDiacriticsPreference(arabic, diacriticsPreference)
        const otherForms = [
          ...new Set(others.map((word) => applyDiacriticsPreference(String(word), diacriticsPreference))),
        ].filter((form) => form !== displayed)
        const highlighted = pronoun === highlightedPronoun
        return (
          <Pressable
            accessibilityLabel={`${localizedPronoun(t, pronoun)}: ${displayed}`}
            accessibilityRole="button"
            accessibilityState={{ selected: highlighted }}
            key={pronoun}
            testID="conjugation-form"
            onLongPress={(event) => onActions(arabic, { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY })}
            onPress={() => onExplain(pronoun, arabic)}
            style={{
              minHeight: 64,
              paddingVertical: 8,
              borderBottomWidth: index === shown.length - 1 ? 0 : StyleSheet.hairlineWidth,
              borderBottomColor: theme.border,
              flexDirection: 'row-reverse',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <InfoIcon />
            <View style={{ alignItems: 'flex-end', minWidth: 90 }}>
              <ArabicText locale="ar" style={{ color: highlighted ? theme.accent : theme.inkMuted, fontSize: 19 }}>
                {applyDiacriticsPreference(ARABIC_PRONOUNS[pronoun], diacriticsPreference)}
              </ArabicText>
              <Text
                style={{
                  color: highlighted ? theme.accent : theme.inkMuted,
                  fontSize: 12,
                  fontStyle: 'italic',
                  textAlign: 'right',
                }}
              >
                {localizedPronoun(t, pronoun, true)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <ArabicText locale="ar" style={{ fontSize: 32, ...(highlighted ? { color: theme.accent } : null) }}>
                {displayed}
              </ArabicText>
              {otherForms.length > 0 && (
                <ArabicText locale="ar" style={{ fontSize: 17, color: theme.inkMuted }}>
                  {otherForms.join('، ')}
                </ArabicText>
              )}
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}
