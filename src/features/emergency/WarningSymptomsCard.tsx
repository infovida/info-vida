import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { InlineNotice } from '../../components/feedback';
import { WARNING_REVIEW_NOTICE } from '../../domain/emergency';
import { colors, radii, spacing, type } from '../../theme/tokens';

export function WarningSymptomsCard() {
  return <View style={styles.card}>
    <View style={styles.heading}>
      <AppIcon name="warning" size={24} color={colors.dangerText} />
      <Text accessibilityRole="header" style={styles.title}>Sintomas de Alerta</Text>
    </View>
    <Text style={styles.badge}>Conteúdo em revisão</Text>
    <InlineNotice message={WARNING_REVIEW_NOTICE} />
  </View>;
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md, borderRadius: radii.card,
    backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: colors.border },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { ...type.section, color: colors.title, flex: 1 },
  badge: { ...type.caption, color: colors.warning },
});
