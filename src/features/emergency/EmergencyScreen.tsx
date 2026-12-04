import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { InlineNotice } from '../../components/feedback';
import { GradientSurface, Screen } from '../../components/layout';
import {
  EMERGENCY_CONTACTS,
  FIRST_AID_TOPICS,
  openEmergencyDialer,
  type EmergencyContact,
} from '../../domain/emergency';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';
import { EmergencyContactCard } from './EmergencyContactCard';
import { EducationalDisclaimerNotice, HeaderEmergencyBanner, KeepCalmCard } from './EmergencyNoticeCard';
import { FirstAidAccordion } from './FirstAidAccordion';
import { WarningSymptomsCard } from './WarningSymptomsCard';

export function EmergencyScreen() {
  const [dialerError, setDialerError] = useState<string | null>(null);
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  const handleCall = async (contact: EmergencyContact) => {
    setDialerError(null);
    const result = await openEmergencyDialer(contact.number);
    if (!result.success) {
      setDialerError(
        `Não foi possível abrir o discador para o ${contact.name} (${contact.number}). Verifique as configurações de telefone do seu aparelho.`
      );
    }
  };

  const toggleAccordion = (id: string) => {
    setExpandedTopicId((prev) => (prev === id ? null : id));
  };

  return (
    <Screen
      header={
        <GradientSurface tone="emergency" readable style={styles.headerContainer}>
          <View style={styles.headerInner}>
            <View style={styles.headerTopRow}>
              <View style={styles.iconBox}>
                <AppIcon name="emergency" color={colors.surface} />
              </View>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={styles.title}>
                  Emergências
                </Text>
                <Text style={styles.subtitle}>Ajuda rápida quando você precisa</Text>
              </View>
            </View>
            <HeaderEmergencyBanner />
          </View>
        </GradientSurface>
      }
    >
      {/* Dialer Error Notice */}
      {dialerError && (
        <InlineNotice tone="error" message={dialerError} />
      )}

      {/* 1. Contatos de Emergência */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <AppIcon name="emergency" size={24} color={colors.dangerText} />
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Contatos de Emergência
          </Text>
        </View>

        <View style={styles.contactList}>
          {EMERGENCY_CONTACTS.map((contact) => (
            <EmergencyContactCard
              key={contact.id}
              contact={contact}
              onCall={handleCall}
            />
          ))}
        </View>
      </View>

      {/* 2. Sintomas de Alerta */}
      <WarningSymptomsCard />

      {/* 3. Primeiros Socorros */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <AppIcon name="health" size={24} color={colors.primary} />
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Primeiros Socorros
          </Text>
        </View>

        <View style={styles.accordionList}>
          {FIRST_AID_TOPICS.map((topic) => (
            <FirstAidAccordion
              key={topic.id}
              topic={topic}
              expanded={expandedTopicId === topic.id}
              onToggle={() => toggleAccordion(topic.id)}
            />
          ))}
        </View>
      </View>

      {/* 4. Mantenha a Calma */}
      <KeepCalmCard />

      {/* 5. Nota de Isenção e Responsabilidade Educativa */}
      <EducationalDisclaimerNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    padding: spacing.xxl,
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.maxWidth - 48,
    alignSelf: 'center',
    gap: spacing.md,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heading: {
    flex: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.field,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...type.title,
    color: colors.surface,
  },
  subtitle: {
    ...type.small,
    color: colors.surface,
    marginTop: spacing.xs,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...type.section,
    color: colors.title,
    fontWeight: '700',
  },
  contactList: {
    gap: spacing.md,
  },
  accordionList: {
    gap: spacing.md,
  },
});
