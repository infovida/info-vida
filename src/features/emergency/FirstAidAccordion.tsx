import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import type { FirstAidTopic } from '../../domain/emergency';
import { colors, radii, spacing, type } from '../../theme/tokens';

export function FirstAidAccordion({
  topic,
  expanded,
  onToggle,
}: {
  topic: FirstAidTopic;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Primeiros socorros: ${topic.title}`}
        accessibilityState={{ expanded }}
        aria-expanded={expanded}
        onPress={onToggle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => [
          styles.headerRow,
          pressed && styles.pressed,
          focused && styles.focused,
        ]}
      >
        <View style={styles.emojiBox}>
          <Text style={styles.emoji}>{topic.emoji}</Text>
        </View>

        <Text style={styles.title}>{topic.title}</Text>

        <View style={[styles.arrowBox, expanded && styles.arrowRotated]}>
          <AppIcon name="arrow" size={20} color={colors.muted} />
        </View>
      </Pressable>

      {expanded && (
        <View style={styles.content}>
          {/* Status Badge */}
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <AppIcon name="info" size={14} color={colors.warning} />
              <Text style={styles.badgeText}>Conteúdo em revisão</Text>
            </View>
          </View>

          <Text style={styles.description}>{topic.description}</Text>

          {/* Steps List */}
          <View style={styles.stepsContainer}>
            {topic.steps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    shadowColor: '#153D68',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  headerRow: {
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emojiBox: {
    width: 44,
    height: 44,
    borderRadius: radii.base,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  title: {
    ...type.subtitle,
    color: colors.title,
    fontWeight: '700',
    flex: 1,
  },
  arrowBox: {
    transform: [{ rotate: '90deg' }],
  },
  arrowRotated: {
    transform: [{ rotate: '270deg' }],
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(21,101,192,0.06)',
    gap: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warningSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.button,
  },
  badgeText: {
    ...type.caption,
    color: colors.warning,
    fontWeight: '600',
  },
  description: {
    ...type.body,
    color: colors.body,
  },
  stepsContainer: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  stepNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumberText: {
    ...type.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  stepText: {
    ...type.small,
    color: colors.body,
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  focused: {
    outlineColor: colors.focus,
    outlineWidth: 2,
    outlineOffset: 2,
  },
});
