import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { WARNING_SYMPTOMS } from '../../domain/emergency';
import { colors, radii, spacing, type } from '../../theme/tokens';

export function WarningSymptomsCard() {
  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <AppIcon name="warning" size={24} color={colors.danger} />
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Sintomas de Alerta
        </Text>
      </View>

      {/* Main Alert Card */}
      <View style={styles.alertCard}>
        {/* Header row inside alert card */}
        <View style={styles.alertCardHeader}>
          <View style={styles.alertIconCircle}>
            <AppIcon name="warning" size={22} color={colors.surface} />
          </View>
          <Text style={styles.alertHeaderTitle}>
            Busque ajuda imediatamente se sentir:
          </Text>
        </View>

        {/* Symptoms 2-Column Grid */}
        <View style={styles.grid}>
          {WARNING_SYMPTOMS.map((symptom) => (
            <View key={symptom.id} style={styles.gridItem}>
              <Text style={styles.emoji}>{symptom.emoji}</Text>
              <Text style={styles.symptomLabel}>{symptom.label}</Text>
            </View>
          ))}
        </View>

        {/* Bottom Alert Banner */}
        <View style={styles.bottomAlertBanner}>
          <View style={styles.bannerContent}>
            <AppIcon name="warning" size={20} color={colors.surface} />
            <Text style={styles.bannerText}>
              Se os sintomas forem graves, procure atendimento de emergência imediatamente!
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...type.section,
    color: colors.title,
    fontWeight: '700',
  },
  alertCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  alertCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  alertIconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.base,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertHeaderTitle: {
    ...type.subtitle,
    color: colors.title,
    fontWeight: '700',
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gridItem: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.base,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    gap: spacing.xs,
    shadowColor: '#153D68',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  emoji: {
    fontSize: 32,
    lineHeight: 38,
    textAlign: 'center',
  },
  symptomLabel: {
    ...type.small,
    color: colors.title,
    fontWeight: '600',
    textAlign: 'center',
  },
  bottomAlertBanner: {
    backgroundColor: colors.danger,
    borderRadius: radii.field,
    padding: spacing.md,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  bannerText: {
    ...type.small,
    color: colors.surface,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
  },
});
