import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { InlineNotice } from '../../components/feedback';
import { GradientSurface } from '../../components/layout';
import { formatDialerAccessibilityLabel, type EmergencyContact } from '../../domain/emergency';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';

export function EmergencyContactCard({ contact, onCall, disabled = false, busy = false, error }: {
  contact: EmergencyContact;
  onCall: (contact: EmergencyContact) => void;
  disabled?: boolean;
  busy?: boolean;
  error?: string;
}) {
  const { width, fontScale } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  const isNarrow = width < 360 || fontScale >= 1.4;
  const unavailable = disabled || contact.status !== 'ready';
  const accessibilityLabel = formatDialerAccessibilityLabel(contact.name, contact.number);

  return (
    <View style={styles.card}>
      <View style={[styles.mainRow, isNarrow && styles.mainRowStack]}>
        <View style={styles.infoGroup}>
          <View style={[styles.iconBox, { backgroundColor: contact.backgroundColor }]}>
            <AppIcon name={contact.icon} size={28} color={contact.iconColor} />
          </View>
          <View style={styles.textGroup}>
            <Text accessibilityRole="header" style={styles.name}>
              {contact.name}
            </Text>
            <Text style={styles.description}>{contact.description}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint="Abre o discador do telefone com este número"
          accessibilityState={{ disabled: unavailable, busy }}
          disabled={unavailable}
          onPress={() => { onCall(contact); }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={({ pressed }) => [
            styles.callButton,
            isNarrow && styles.callButtonFullWidth,
            pressed && styles.pressed,
            focused && styles.focused,
          ]}
        >
          <GradientSurface
            readable
            tone="brand"
            gradientColors={contact.buttonGradient}
            style={styles.buttonGradient}
          >
            <View style={styles.buttonContent}>
              <AppIcon name="emergency" size={22} color={colors.surface} />
              <Text selectable style={styles.numberText}>{contact.number}</Text>
            </View>
          </GradientSurface>
        </Pressable>
      </View>
      {contact.status !== 'ready' && <InlineNotice message="Contato em revisão. A abertura do discador ainda não está disponível." />}
      {error && <InlineNotice tone="error" message={error} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#153D68',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  mainRowStack: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  infoGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: radii.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
  },
  name: {
    ...type.subtitle,
    color: colors.title,
    fontWeight: '700',
  },
  description: {
    ...type.small,
    color: colors.muted,
    marginTop: 2,
  },
  callButton: {
    minHeight: layout.minTouch,
    borderRadius: radii.base,
    overflow: 'hidden',
  },
  callButtonFullWidth: {
    width: '100%',
    marginTop: spacing.xs,
  },
  buttonGradient: {
    borderRadius: radii.base,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  numberText: {
    ...type.section,
    color: colors.surface,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  focused: {
    outlineColor: colors.focus,
    outlineWidth: 2,
    outlineOffset: 2,
  },
});
