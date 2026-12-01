import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { newsSources, type RealNewsItem } from '../../domain/news';
import { cardShadow, colors, radii, spacing, type } from '../../theme/tokens';
import { CategoryBadge } from './NewsComponents';

export const formatNewsDate = (value: string) => value.length > 10
  ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' }).format(new Date(value))
  : value.split('-').reverse().join('/');
export function RealNewsCard({ item, onOpen }: { item: RealNewsItem; onOpen: () => void }) {
  const [focused, setFocused] = useState(false);
  const { fontScale } = useWindowDimensions();
  return <Pressable accessible accessibilityRole="button" accessibilityLabel={`Ver notícia: ${item.title}`}
    accessibilityHint="Abre os detalhes e o link para a fonte" onPress={onOpen}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }, focused && styles.focus]}>
    <View style={styles.meta}><CategoryBadge categoryId={item.categoryId} />
      <Text style={styles.metaText}>{formatNewsDate(item.publishedDate)}</Text></View>
    <Text style={styles.title}>{item.title}</Text>
    <Text style={styles.summary} numberOfLines={fontScale >= 1.5 ? undefined : 2}>{item.summary}</Text>
    <View style={styles.meta}><Text style={styles.source}>{newsSources[item.sourceId].label}</Text>
      <View style={styles.action}><Text style={styles.link}>Ver notícia</Text><AppIcon name="forward" size={16} /></View></View>
  </Pressable>;
}
const styles = StyleSheet.create({
  card: { ...cardShadow, padding: spacing.xl, gap: spacing.md, backgroundColor: colors.surface,
    borderRadius: radii.card, borderWidth: 1, borderColor: colors.border },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  metaText: { ...type.caption, color: colors.muted }, title: { ...type.label, fontWeight: '700', color: colors.title },
  summary: { ...type.small, color: colors.muted }, source: { ...type.caption, color: colors.body, flexShrink: 1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs }, link: { ...type.caption, color: colors.primary },
  focus: { outlineWidth: 2, outlineColor: colors.focus },
});
