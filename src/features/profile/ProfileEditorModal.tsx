import { useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientButton, IconButton } from '../../components/controls';
import { InlineNotice } from '../../components/feedback';
import {
  PROFILE_AVATARS,
  validateProfileName,
  type LocalProfileIdentity,
  type ProfileAvatarId,
} from '../../domain/profile';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';

function ProfileEditorForm({
  initialProfile,
  submitLabel,
  onClose,
  onSave,
}: {
  initialProfile: LocalProfileIdentity | null;
  submitLabel: string;
  onClose: () => void;
  onSave: (input: { name: string; avatarId: ProfileAvatarId }) => Promise<void>;
}) {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [avatarId, setAvatarId] = useState<ProfileAvatarId>(initialProfile?.avatarId ?? PROFILE_AVATARS[0].id);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const submitting = useRef(false);

  const handleClose = () => {
    if (saving || submitting.current) return;
    onClose();
  };

  const handleSubmit = async () => {
    if (submitting.current) return;
    const validation = validateProfileName(name);
    if (!validation.valid) {
      setError(validation.error);
      inputRef.current?.focus();
      return;
    }
    submitting.current = true;
    setSaving(true);
    setError(undefined);
    try {
      await onSave({ name: validation.normalized, avatarId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o perfil neste aparelho.');
      submitting.current = false;
      setSaving(false);
    }
  };

  const modalTitle = initialProfile ? 'Editar perfil local' : 'Identificar perfil no aparelho';

  return (
    <SafeAreaView style={styles.overlay}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View accessibilityViewIsModal role="dialog" aria-label={modalTitle} style={styles.sheet}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>{modalTitle}</Text>
            <IconButton label="Fechar edição de perfil" icon="close" onPress={handleClose} disabled={saving} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
            <InlineNotice message="Sem senha, e-mail ou servidor: seu nome e progresso ficam salvos apenas neste aparelho." />

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Como prefere ser chamado(a)?</Text>
              <TextInput
                ref={inputRef}
                value={name}
                onChangeText={value => {
                  setName(value);
                  if (error) setError(undefined);
                }}
                placeholder="Ex.: Ana"
                placeholderTextColor={colors.muted}
                maxLength={40}
                autoCapitalize="words"
                autoCorrect={false}
                editable={!saving}
                returnKeyType="done"
                onSubmitEditing={() => { void handleSubmit(); }}
                accessibilityLabel="Nome ou apelido"
                style={[styles.input, Boolean(error) && styles.inputError]}
              />
              <Text style={styles.helper}>Entre 2 e 40 caracteres. Pode ser apenas seu primeiro nome ou apelido.</Text>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Escolha um avatar</Text>
              <View style={styles.avatarGrid}>
                {PROFILE_AVATARS.map(option => {
                  const selected = option.id === avatarId;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Avatar ${option.label}`}
                      accessibilityState={{ selected, disabled: saving }}
                      disabled={saving}
                      onPress={() => setAvatarId(option.id)}
                      style={({ pressed }) => [
                        styles.avatarOption,
                        selected && styles.avatarOptionSelected,
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      <Text accessible={false} style={styles.avatarEmoji}>{option.emoji}</Text>
                      <Text style={[styles.avatarCaption, selected && styles.avatarCaptionSelected]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {error && <InlineNotice tone="error" message={error} />}

            <View style={styles.actions}>
              <GradientButton label={submitLabel} icon="check" onPress={() => { void handleSubmit(); }} loading={saving} />
              <GradientButton label="Cancelar" variant="secondary" onPress={handleClose} disabled={saving} />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function ProfileEditorModal({
  visible,
  initialProfile,
  submitLabel = 'Salvar perfil',
  onClose,
  onSave,
}: {
  visible: boolean;
  initialProfile: LocalProfileIdentity | null;
  submitLabel?: string;
  onClose: () => void;
  onSave: (input: { name: string; avatarId: ProfileAvatarId }) => Promise<void>;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {visible && (
        <ProfileEditorForm
          key={`${initialProfile?.updatedAt ?? 'new'}`}
          initialProfile={initialProfile}
          submitLabel={submitLabel}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: spacing.lg },
  keyboard: { width: '100%', maxHeight: '100%', alignItems: 'center', justifyContent: 'center' },
  sheet: {
    width: '100%',
    maxWidth: layout.maxWidth,
    maxHeight: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  title: { ...type.section, color: colors.title, flex: 1 },
  body: { padding: spacing.xl, gap: spacing.lg },
  fieldGroup: { gap: spacing.sm },
  label: { ...type.label, color: colors.title },
  input: {
    ...type.body,
    color: colors.text,
    backgroundColor: colors.background,
    borderRadius: radii.field,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 52,
  },
  inputError: { borderColor: colors.danger },
  helper: { ...type.caption, color: colors.muted },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  avatarOption: {
    minWidth: 74,
    minHeight: 68,
    flexGrow: 1,
    flexBasis: '22%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.field,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
    gap: spacing.xs,
  },
  avatarOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.softBlue,
  },
  avatarEmoji: { fontSize: 26 },
  avatarCaption: { ...type.caption, color: colors.body, textAlign: 'center' },
  avatarCaptionSelected: { color: colors.primary, fontWeight: '700' },
  actions: { gap: spacing.sm },
});
