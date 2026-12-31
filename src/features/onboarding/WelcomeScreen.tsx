import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientButton } from '../../components/controls';
import { InlineNotice } from '../../components/feedback';
import { GradientSurface } from '../../components/layout';
import { getProfileAvatar, type ProfileAvatarId } from '../../domain/profile';
import { cardShadow, colors, layout, radii, spacing, type } from '../../theme/tokens';
import { ProfileEditorModal } from '../profile/ProfileEditorModal';
import { useOptionalProfile } from '../profile/ProfileProvider';

/** Fallback keeps the institution name available even if an asset cannot load. */
function LocalLogo({ source, label, style }: { source: ImageSourcePropType; label: string; style: StyleProp<ImageStyle> }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <View style={[style, styles.logoFallback, { minHeight: StyleSheet.flatten(style)?.height }]}>
      <Text style={styles.logoFallbackText}>{label}</Text>
    </View>
  ) : (
    <Image
      source={source}
      accessibilityLabel={label}
      accessibilityRole="image"
      accessible
      resizeMode="contain"
      style={style}
      onError={() => setFailed(true)}
    />
  );
}

export function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const { fontScale } = useWindowDimensions();
  const profileContext = useOptionalProfile();
  const starting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [editorVisible, setEditorVisible] = useState(false);

  const navigateStart = () => {
    if (starting.current) return;
    starting.current = true;
    setBusy(true);
    setError(undefined);
    try {
      onStart();
    } catch {
      starting.current = false;
      setBusy(false);
      setError('Não foi possível abrir o InfoVida. Tente novamente.');
    }
  };

  const enterWithSavedProfile = async () => {
    if (!profileContext || starting.current) return;
    setBusy(true);
    setError(undefined);
    try {
      await profileContext.setSessionMode('local');
      navigateStart();
    } catch {
      setBusy(false);
      setError('Não foi possível ativar seu perfil local neste aparelho.');
    }
  };

  const enterAsGuest = async () => {
    if (!profileContext || starting.current) return;
    setBusy(true);
    setError(undefined);
    try {
      await profileContext.setSessionMode('guest');
      navigateStart();
    } catch {
      setBusy(false);
      setError('Não foi possível alternar para o modo visitante.');
    }
  };

  const handleSaveAndEnter = async (input: { name: string; avatarId: ProfileAvatarId }) => {
    if (!profileContext) return;
    await profileContext.saveIdentity(input);
    setEditorVisible(false);
    navigateStart();
  };

  const savedProfile = profileContext?.status === 'ready' ? profileContext.profileState.profile : null;
  const sessionMode = profileContext?.status === 'ready' ? profileContext.profileState.sessionMode : 'guest';
  const avatar = savedProfile ? getProfileAvatar(savedProfile.avatarId) : null;

  return (
    <GradientSurface readable style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
          <View style={styles.content}>
            <View style={styles.hero}>
              <View style={styles.brandBox}>
                <LocalLogo
                  source={require('../../../assets/figma-make/logo_pet__1_.png')}
                  label="PET-TECHSUS — Transformação Digital no SUS"
                  style={styles.brandLogo}
                />
              </View>
              <View style={styles.brandText}>
                <Text accessibilityRole="header" style={styles.name}>InfoVida</Text>
                <Text style={styles.slogan}>Sua saúde, nossa prioridade</Text>
              </View>
            </View>
            <View style={styles.footer}>
              {savedProfile && avatar && (
                <View style={styles.savedProfileCard}>
                  <View style={styles.savedAvatarBox}>
                    <Text accessible={false} style={styles.savedAvatarEmoji}>{avatar.emoji}</Text>
                  </View>
                  <View style={styles.savedProfileInfo}>
                    <Text style={styles.savedProfileLabel}>
                      {sessionMode === 'local' ? 'Perfil ativo neste celular' : 'Perfil salvo neste celular'}
                    </Text>
                    <Text style={styles.savedProfileName}>{savedProfile.name}</Text>
                  </View>
                </View>
              )}

              {savedProfile && sessionMode === 'guest' && (
                <GradientButton
                  label={`Entrar como ${savedProfile.name}`}
                  variant="secondary"
                  size="large"
                  onPress={() => { void enterWithSavedProfile(); }}
                  loading={busy}
                />
              )}

              <GradientButton
                label="Começar"
                variant="secondary"
                size="large"
                onPress={navigateStart}
                loading={busy}
              />

              {profileContext?.status === 'ready' && !savedProfile && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Identificar perfil no aparelho"
                  accessibilityState={{ disabled: busy }}
                  disabled={busy}
                  onPress={() => setEditorVisible(true)}
                  style={({ pressed }) => [styles.ghostAction, pressed && { opacity: 0.8 }, busy && { opacity: 0.6 }]}
                >
                  <Text style={styles.ghostActionText}>Identificar perfil no aparelho</Text>
                </Pressable>
              )}

              {savedProfile && sessionMode === 'local' && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Usar como visitante"
                  accessibilityState={{ disabled: busy }}
                  disabled={busy}
                  onPress={() => { void enterAsGuest(); }}
                  style={({ pressed }) => [styles.ghostAction, pressed && { opacity: 0.8 }, busy && { opacity: 0.6 }]}
                >
                  <Text style={styles.ghostActionText}>Usar como visitante</Text>
                </Pressable>
              )}

              <Text style={styles.guestMessage}>Acesse os conteúdos sem criar conta</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Política de privacidade"
                onPress={() => router.push('/privacy')} style={styles.ghostAction}>
                <Text style={styles.ghostActionText}>Política de privacidade</Text>
              </Pressable>
              {error && <InlineNotice tone="error" message={error} />}
              <View style={styles.institutions}>
                <View style={[styles.institution, fontScale >= 1.5 && styles.stackedInstitution]}>
                  <Text style={styles.institutionLabel}>Desenvolvido por</Text>
                  <View style={styles.institutionBox}>
                    <LocalLogo
                      source={require('../../../assets/figma-make/Unifal.png')}
                      label="UNIFAL-MG"
                      style={styles.institutionLogo}
                    />
                  </View>
                </View>
                <View style={[styles.institution, fontScale >= 1.5 && styles.stackedInstitution]}>
                  <Text style={styles.institutionLabel}>Apoio</Text>
                  <View style={styles.institutionBox}>
                    <LocalLogo
                      source={require('../../../assets/figma-make/Captura_de_tela_2026-07-07_172314.png')}
                      label="Ministério da Saúde"
                      style={styles.institutionLogo}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {profileContext && (
        <ProfileEditorModal
          visible={editorVisible}
          initialProfile={savedProfile}
          submitLabel="Salvar e entrar"
          onClose={() => setEditorVisible(false)}
          onSave={handleSaveAndEnter}
        />
      )}
    </GradientSurface>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flexGrow: 1, padding: spacing.xxl, alignItems: 'center' },
  content: { width: '100%', maxWidth: 448, flexGrow: 1 },
  hero: {
    flexGrow: 1,
    flexShrink: 0,
    minHeight: 280,
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxl,
  },
  brandBox: { ...cardShadow, backgroundColor: colors.surface, borderRadius: radii.brand, padding: spacing.xl },
  brandLogo: { width: 112, height: 112 },
  brandText: { gap: spacing.sm, alignItems: 'center', alignSelf: 'stretch' },
  name: { ...type.brand, color: colors.surface, textAlign: 'center' },
  slogan: { ...type.subtitle, fontWeight: '400', color: colors.surface, textAlign: 'center' },
  footer: { gap: spacing.md },
  savedProfileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.field,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  savedAvatarBox: {
    width: 48,
    height: 48,
    borderRadius: radii.icon,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedAvatarEmoji: { fontSize: 24 },
  savedProfileInfo: { flex: 1 },
  savedProfileLabel: { ...type.caption, color: colors.surface },
  savedProfileName: { ...type.subtitle, color: colors.surface, fontWeight: '700' },
  ghostAction: {
    minHeight: layout.minTouch,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.surface,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostActionText: { ...type.label, color: colors.surface, textAlign: 'center' },
  guestMessage: { ...type.small, color: colors.surface, textAlign: 'center' },
  institutions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.sm },
  institution: { flexGrow: 1, flexBasis: 128, gap: spacing.sm },
  stackedInstitution: { flexBasis: '100%' },
  institutionLabel: { ...type.caption, fontWeight: '600', color: colors.surface, textAlign: 'center' },
  institutionBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.field,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  institutionLogo: { width: '100%', height: 40 },
  logoFallback: { height: 'auto', alignItems: 'center', justifyContent: 'center' },
  logoFallbackText: { ...type.caption, color: colors.primary, textAlign: 'center' },
});
