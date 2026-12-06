import { transliterateReverse } from '@pacote/buckwalter'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { ActivityIndicator, Share, Text, View } from 'react-native'
import { PRONOUN_IDS } from '../../../../../src/paradigms/pronouns'
import { ALL_TENSES } from '../../../../../src/paradigms/tense'
import { applyDiacriticsPreference } from '../../../../../src/paradigms/tokens'
import type { DisplayVerb } from '../../../../../src/paradigms/verb-types'
import { getVerbById } from '../../../../../src/paradigms/verbs'
import { ArabicText } from '../../components/ArabicText'
import { CAPS_TRACKING } from '../../components/Heading'
import { Surface } from '../../components/Surface'
import { getCopy, useSystemLanguage } from '../../i18n/copy'
import { useUserData, useUserDataValue } from '../../storage/UserDataProvider'
import { useDiacriticsPreference, useSpeechVoice } from '../../storage/user-data-hooks'
import { useThemeTokens } from '../../theme/tokens'
import { VerbDetail } from './VerbDetail'

export function VerbScreen({ source }: { source: 'search' | 'build' }) {
  const params = useLocalSearchParams<{ verbId: string; paradigm?: string; pronoun?: string }>()
  const verbId = Array.isArray(params.verbId) ? params.verbId[0] : params.verbId
  // Route params are plain strings: a tense opens its table, a nominal is highlighted below it.
  const initialTense = ALL_TENSES.find((tense) => tense === params.paradigm)
  const highlightedNominal = (['masdar', 'active.participle', 'passive.participle'] as const).find(
    (paradigm) => paradigm === params.paradigm,
  )
  const highlightedPronoun = PRONOUN_IDS.find((pronoun) => pronoun === params.pronoun)
  const router = useRouter()
  const canGoBack = router.canGoBack()
  const theme = useThemeTokens()
  const { ready, put, remove } = useUserData()
  const verb = verbId ? getVerbById(verbId) : undefined
  const isFavorite = Boolean(useUserDataValue(`favorite:${verbId}`))
  const language = useSystemLanguage()
  const { t } = getCopy(language)
  const diacriticsPreference = useDiacriticsPreference()
  const speechVoice = useSpeechVoice()

  if (!ready) {
    return (
      <Surface style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel={t('loading.verb')} />
      </Surface>
    )
  }

  if (!verb) {
    return (
      <Surface style={{ flex: 1, padding: 24 }}>
        <Text style={{ color: theme.ink }}>{t('verb.unavailable')}</Text>
      </Surface>
    )
  }

  const toggleFavorite = () => {
    const key = `favorite:${verb.id}` as const
    void (isFavorite ? remove(key) : put(key, true))
  }
  const openVerb = (related: DisplayVerb) => {
    router.push({
      pathname: source === 'build' ? '/build/verb/[verbId]' : '/search/verb/[verbId]',
      params: { verbId: related.id },
    })
  }
  const prepositions = (verb.prepositions ?? []).map((preposition) => {
    const arabic = applyDiacriticsPreference(transliterateReverse(preposition), diacriticsPreference)
    return ['bi', 'li', 'ka'].includes(preposition) ? `${arabic}ـ` : arabic
  })

  return (
    <>
      <Stack.Screen
        options={{
          title: applyDiacriticsPreference(verb.lemma, diacriticsPreference),
          headerTitleAlign: 'center',
          headerBackButtonDisplayMode: 'minimal',
          headerTitle:
            verb.synthetic || prepositions.length > 0
              ? () => (
                  <View style={{ alignItems: 'center' }}>
                    <ArabicText style={{ color: theme.accent, fontSize: 27 }}>
                      {applyDiacriticsPreference(verb.lemma, diacriticsPreference)}
                    </ArabicText>
                    {verb.synthetic && (
                      <Text
                        style={{
                          color: theme.inkSecondary,
                          fontSize: 10,
                          letterSpacing: CAPS_TRACKING,
                          textTransform: 'uppercase',
                        }}
                      >
                        {t('verb.generated')}
                      </Text>
                    )}
                    {prepositions.length > 0 && (
                      <ArabicText style={{ color: theme.inkSecondary, fontSize: 16 }}>
                        {prepositions.join(' · ')}
                      </ArabicText>
                    )}
                  </View>
                )
              : undefined,
          headerTitleStyle: { color: theme.accent, fontSize: 27 },
        }}
      />
      {canGoBack ? null : (
        <Stack.Toolbar placement="left">
          <Stack.Toolbar.Button
            accessibilityLabel={source === 'build' ? t('tabs.build') : t('tabs.search')}
            icon="chevron.left"
            onPress={() => router.replace(source === 'build' ? '/build' : '/search')}
            tintColor={theme.accent}
          />
        </Stack.Toolbar>
      )}
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          accessibilityLabel={t('aria.share')}
          icon="square.and.arrow.up"
          onPress={() => void Share.share({ url: `https://musarrif.com/verbs/${encodeURIComponent(verb.id)}` })}
          tintColor={theme.accent}
        />
        <Stack.Toolbar.Button
          accessibilityLabel={isFavorite ? t('aria.favourite.remove') : t('aria.favourite.add')}
          icon={isFavorite ? 'heart.fill' : 'heart'}
          onPress={toggleFavorite}
          tintColor={theme.accent}
        />
      </Stack.Toolbar>
      <VerbDetail
        diacriticsPreference={diacriticsPreference}
        highlightedNominal={highlightedNominal}
        highlightedPronoun={highlightedPronoun}
        initialTense={initialTense}
        language={language}
        onOpenVerb={openVerb}
        speechVoice={speechVoice}
        verb={verb}
      />
    </>
  )
}
