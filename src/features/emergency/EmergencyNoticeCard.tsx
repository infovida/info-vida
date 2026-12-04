import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { GradientSurface } from '../../components/layout';
import { EMERGENCY_EDUCATIONAL_DISCLAIMER } from '../../domain/emergency';
import { colors, radii, spacing, type } from '../../theme/tokens';

export function HeaderEmergencyBanner() {
  return (
    <View style={styles.headerBannerContainer}>
      <View style={styles.headerBannerContent}>
        <View style={styles.pulseIconBox}>
          <AppIcon name="health" size={22} color={colors.surface} />
        </View>
        <Text style={styles.headerBannerText}>
          Em caso de emergência grave, ligue imediatamente para o SAMU (192)
        </Text>
      </View>
    </View>
  );
}

export function KeepCalmCard() {
  return (
    <GradientSurface tone="action" style={styles.keepCalmCard}>
      <View style={styles.keepCalmContent}>
        <View style={styles.keepCalmIconBox}>
          <AppIcon name="health" size={36} color={colors.surface} />
        </View>
        <Text accessibilityRole="header" style={styles.keepCalmTitle}>
          Mantenha a Calma
        </Text>
        <Text style={styles.keepCalmText}>
          Em situações de emergência, manter a calma é fundamental. Respire fundo e siga as orientações de primeiros socorros enquanto aguarda ajuda profissional.
        </Text>
      </View>
    </GradientSurface>
  );
}

export function EducationalDisclaimerNotice() {
  return (
    <View style={styles.disclaimerContainer}>
      <AppIcon name="info" size={18} color={colors.muted} />
      <Text style={styles.disclaimerText}>{EMERGENCY_EDUCATIONAL_DISCLAIMER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBannerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: radii.card,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  headerBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pulseIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.field,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBannerText: {
    ...type.small,
    color: colors.surface,
    fontWeight: '700',
    flex: 1,
  },
  keepCalmCard: {
    borderRadius: radii.card,
    padding: spacing.xxl,
    overflow: 'hidden',
  },
  keepCalmContent: {
    alignItems: 'center',
    gap: spacing.md,
  },
  keepCalmIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepCalmTitle: {
    ...type.title,
    color: colors.surface,
    fontWeight: '700',
    textAlign: 'center',
  },
  keepCalmText: {
    ...type.body,
    color: colors.surface,
    textAlign: 'center',
    opacity: 0.95,
  },
  disclaimerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
  },
  disclaimerText: {
    ...type.caption,
    color: colors.muted,
    flex: 1,
    lineHeight: 18,
  },
});
