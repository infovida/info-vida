import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryChip, GradientButton } from '../../components/controls';
import { EmptyState } from '../../components/feedback';
import { GradientSurface } from '../../components/layout';
import { filterNews, type RealNewsCategory, type RealNewsItem } from '../../domain/news';
import type { NewsCatalogueState } from '../../services/news/newsCatalogueStore';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';
import { realNewsCategoryOptions } from './data/categories';
import { NewsHeader, NewsLoading } from './NewsComponents';
import { useNews } from './NewsProvider';
import { formatNewsDate, RealNewsCard } from './RealNewsCard';

export function RealNewsScreen() {
  const { state, refreshing, failed, observedAt, refresh } = useNews();
  const [category, setCategory] = useState<RealNewsCategory | 'all'>('all');
  const [frozen, setFrozen] = useState<NewsCatalogueState | null>(null);
  const opening = useRef(false);
  const offset = useRef(0);
  const list = useRef<FlatList<RealNewsItem>>(null);
  useFocusEffect(useCallback(() => {
    opening.current = false; setFrozen(null);
    requestAnimationFrame(() => list.current?.scrollToOffset({ offset: offset.current, animated: false }));
  }, []));
  const displayed = frozen ?? state;
  const items = displayed ? filterNews(displayed.catalogue, category) : [];
  const choose = (value: RealNewsCategory | 'all') => {
    offset.current = 0; list.current?.scrollToOffset({ offset: 0, animated: false }); setCategory(value);
  };
  const stale = displayed && observedAt - Date.parse(displayed.lastCheckedAt ?? displayed.catalogue.generatedAt) > 48 * 3600000;
  return <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
    <NewsHeader onProfile={() => router.navigate('/profile')} />
    <FlatList ref={list} testID="news-list" data={items} keyExtractor={item => item.id}
      refreshing={refreshing} onRefresh={() => { void refresh(true); }} scrollEventThrottle={100}
      onScroll={event => { offset.current = event.nativeEvent.contentOffset.y; }}
      onScrollEndDrag={event => { offset.current = event.nativeEvent.contentOffset.y; }}
      onMomentumScrollEnd={event => { offset.current = event.nativeEvent.contentOffset.y; }}
      contentContainerStyle={styles.list}
      ListHeaderComponent={<View style={styles.header}>
        <View style={styles.intro}><Text accessibilityRole="header" style={styles.title}>Notícias de saúde</Text>
          <Text style={styles.body}>Seleção de fontes públicas e jornalísticas</Text>
          {displayed && <Text style={styles.meta}>{displayed.lastCheckedAt
            ? `Última verificação: ${formatNewsDate(displayed.lastCheckedAt)}`
            : `Seleção salva em ${formatNewsDate(displayed.catalogue.generatedAt)}`}</Text>}
          <Text style={styles.meta}>Conteúdo informativo. Não substitui atendimento profissional.</Text>
        </View>
        {(state?.updateFailed || failed) && <Text accessibilityRole="alert" style={styles.warning}>Não foi possível verificar atualizações. A seleção salva continua disponível.</Text>}
        {stale && <Text style={styles.warning}>Não foi possível verificar atualizações desde {formatNewsDate(displayed!.lastCheckedAt ?? displayed!.catalogue.generatedAt)}.</Text>}
        {state?.cacheIssue && <Text accessibilityRole="alert" style={styles.warning}>Não foi possível salvar as notícias para acesso offline. Os dados anteriores foram preservados.</Text>}
        <GradientButton label="Atualizar notícias" variant="secondary" loading={refreshing} onPress={() => { void refresh(true); }} />
        <Pressable accessibilityRole="button" accessibilityLabel="Aprenda com o Quiz" onPress={() => router.navigate('/quiz')}>
          <GradientSurface tone="education" readable style={styles.promotion}>
            <Text style={styles.promotionTitle}>Aprenda com o Quiz</Text>
            <Text style={styles.promotionBody}>Explore os temas do aplicativo</Text>
          </GradientSurface>
        </Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {realNewsCategoryOptions.map(item => <CategoryChip key={item.id} label={item.label} icon={item.icon}
            selected={category === item.id} onPress={() => choose(item.id)} />)}
        </ScrollView>
        <Text accessibilityRole="header" style={styles.heading}>{category === 'all' ? 'Seleção de notícias' : realNewsCategoryOptions.find(item => item.id === category)?.label}</Text>
      </View>}
      ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
      renderItem={({ item }) => <RealNewsCard item={item} onOpen={() => {
        if (opening.current) return;
        opening.current = true; setFrozen(state);
        router.push({ pathname: '/articles/[id]', params: { id: item.id } });
      }} />}
      ListEmptyComponent={!displayed && !failed ? <NewsLoading label="Carregando notícias…" />
        : !displayed ? <EmptyState title="Não foi possível carregar as notícias" message="Tente novamente."
          action={{ label: 'Tentar novamente', onPress: () => { void refresh(true); } }} />
          : <EmptyState title="Nenhuma notícia nesta categoria" message="Escolha outro tema ou veja a seleção completa."
            action={{ label: 'Ver todas', onPress: () => choose('all') }} />}
    />
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { gap: spacing.lg, paddingBottom: spacing.lg }, intro: { gap: spacing.sm }, title: { ...type.title, color: colors.title },
  body: { ...type.small, color: colors.body }, meta: { ...type.caption, color: colors.muted },
  warning: { ...type.small, color: colors.warning, backgroundColor: colors.warningSoft, padding: spacing.md, borderRadius: radii.field },
  heading: { ...type.subtitle, color: colors.title }, chips: { gap: spacing.sm },
  promotion: { borderRadius: radii.card, overflow: 'hidden', padding: spacing.xl, gap: spacing.xs },
  promotionTitle: { ...type.subtitle, color: colors.surface }, promotionBody: { ...type.small, color: colors.surface },
});
