import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientButton, IconButton } from '../../components/controls';
import { EmptyState } from '../../components/feedback';
import { newsSources, validateNewsUrl } from '../../domain/news';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';
import { ArticleReadAction } from './ArticleReadAction';
import { CategoryBadge, NewsLoading } from './NewsComponents';
import { useNews } from './NewsProvider';
import { formatNewsDate } from './RealNewsCard';

export function RealArticleScreen({ id }: { id: string }) {
  const { state, store, lookup, refresh } = useNews();
  const load = useCallback(() => id ? lookup(id) : Promise.resolve({ status: 'not-found' as const }), [id, lookup]);
  const { result, retry } = useAsyncResource(load);
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState(false);
  const openingGuard = useRef(false);
  const withdrawn = state?.catalogue.withdrawnIds.includes(id);
  const item = result.status === 'ready' && result.data.status === 'ready' && !withdrawn ? result.data.item : null;
  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/home'); };
  const unavailable = result.status === 'error' || (result.status === 'ready' && result.data.status === 'unavailable');
  const openSource = async () => {
    if (!item || openingGuard.current) return;
    openingGuard.current = true; setOpening(true); setOpenError(false);
    try {
      const latest = await store.read();
      const current = latest.catalogue.items.find(value => value.id === id);
      if (!current || latest.catalogue.withdrawnIds.includes(id)) { await lookup(id); retry(); return; }
      await Linking.openURL(validateNewsUrl(current.sourceUrl, current.sourceId));
    } catch { setOpenError(true); }
    finally { openingGuard.current = false; setOpening(false); }
  };
  return <SafeAreaView style={styles.screen}>
    <View style={styles.headerBar}>
      <View style={styles.header}><IconButton icon="arrow" label="Voltar" onPress={back} />
        {item ? <CategoryBadge categoryId={item.categoryId} /> : <Text style={styles.source}>Notícia</Text>}</View>
    </View>
    <ScrollView contentContainerStyle={styles.content}>
      {result.status === 'loading' ? <NewsLoading label="Carregando notícia…" />
        : !item ? <EmptyState title={withdrawn || (result.status === 'ready' && result.data.status === 'withdrawn') ? 'Notícia indisponível'
          : unavailable ? 'Não foi possível consultar esta notícia' : 'Notícia não encontrada'}
          message={unavailable ? 'A seleção salva não contém este item. Tente consultar novamente quando houver conexão.' : 'Este conteúdo não está disponível na seleção atual.'}
          action={unavailable ? { label: 'Tentar novamente', onPress: () => { void refresh(true).then(retry); } }
            : { label: 'Voltar ao início', onPress: () => router.replace('/home') }} />
          : <>
            <Text style={styles.eyebrow}>SOBRE ESTA NOTÍCIA</Text>
            <Text accessibilityRole="header" style={styles.title}>{item.title}</Text>
            <View style={styles.metadata}><Text style={styles.source}>{newsSources[item.sourceId].label}</Text>
              <Text style={styles.meta}>Publicado em {formatNewsDate(item.publishedDate)}</Text>
              {item.author && <Text style={styles.meta}>{item.author}</Text>}</View>
            <Text style={styles.summary}>{item.summary}</Text>
            <View style={styles.sourceBox}><Text style={styles.body}>Leia o texto completo no site de {newsSources[item.sourceId].label}.</Text>
              <Text style={styles.meta}>O conteúdo integral exige conexão. Abre no navegador.</Text>
              <GradientButton label={`Ler na fonte — ${newsSources[item.sourceId].host}`} icon="forward" loading={opening}
                onPress={() => { void openSource(); }} />
              {openError && <Text accessibilityRole="alert" style={styles.error}>Não foi possível abrir o navegador. Tente novamente.</Text>}
            </View>
            <ArticleReadAction key={item.id} articleId={item.id} verifyAvailable={async () => {
              const latest = await store.read();
              const current = latest.catalogue.items.find(value => value.id === item.id && value.kind === 'real-news');
              if (!current
                || latest.catalogue.withdrawnIds.includes(item.id)) {
                await lookup(item.id);
                retry();
                throw new Error('Esta notícia não está mais disponível para registrar leitura.');
              }
              return current.categoryId;
            }} />
            <Text style={styles.meta}>{item.attribution}</Text>
            <Text style={styles.notice}>Conteúdo informativo. Não substitui atendimento profissional.</Text>
          </>}
    </ScrollView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  headerBar: { width: '100%', backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.border },
  header: { width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center',
    gap: spacing.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  content: { width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', padding: spacing.xxl, gap: spacing.xl, paddingBottom: spacing.huge },
  eyebrow: { ...type.caption, color: colors.primary, letterSpacing: 1 }, title: { ...type.title, color: colors.title },
  metadata: { gap: spacing.xs }, source: { ...type.small, color: colors.primary, fontWeight: '600' },
  meta: { ...type.small, color: colors.muted }, body: { ...type.body, color: colors.body },
  summary: { ...type.body, color: colors.body, borderLeftWidth: 4, borderLeftColor: colors.accent, paddingLeft: spacing.lg },
  sourceBox: { padding: spacing.xl, gap: spacing.lg, borderRadius: radii.card, backgroundColor: colors.surface },
  notice: { ...type.small, color: colors.body }, error: { ...type.small, color: colors.dangerText },
});
