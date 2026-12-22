import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '../../components/controls';
import { GradientSurface, SurfaceCard } from '../../components/layout';
import { formatCivilDatePtBr } from '../../domain/profile';
import type { summarizeRewards } from '../../domain/rewards';
import { colors, layout, spacing, type } from '../../theme/tokens';

type Achievement = ReturnType<typeof summarizeRewards>['achievements'][number];
export function AchievementCard({ achievement }: { achievement: Achievement }) {
  const [expanded, setExpanded] = useState(false);
  return <SurfaceCard>
    <Pressable accessibilityRole="button" accessibilityLabel={`Detalhes: ${achievement.name}`}
      accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)} style={styles.button}>
      <GradientSurface gradientColors={achievement.earnedDate ? achievement.colors : ['#64748B', '#94A3B8']} style={styles.medal}>
        <Text accessible={false} style={styles.emoji}>{achievement.emoji}</Text>
      </GradientSurface>
      <Text style={styles.title}>{achievement.name}</Text>
      <Text style={styles.body}>{achievement.earnedDate ? 'Conquistada' : 'Bloqueada'} · {expanded ? 'Ocultar detalhes' : 'Ver detalhes'}</Text>
    </Pressable>
    {expanded && <View style={styles.details}>
      <Text style={styles.body}>{achievement.requirement}</Text>
      <Text style={styles.body}>{achievement.current} de {achievement.goal}</Text>
      <ProgressBar value={achievement.current / achievement.goal * 100} label={`Progresso: ${achievement.name}`} />
      {achievement.earnedDate && <Text style={styles.body}>Conquistada em {formatCivilDatePtBr(achievement.earnedDate)}</Text>}
    </View>}
  </SurfaceCard>;
}
const styles = StyleSheet.create({
  button: { minHeight: layout.minTouch, alignItems: 'center', gap: spacing.sm },
  medal: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 32 }, title: { ...type.subtitle, color: colors.title, textAlign: 'center' },
  body: { ...type.small, color: colors.body, textAlign: 'center' }, details: { gap: spacing.sm },
});
