import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { NotificationsButton } from '../notifications/NotificationsButton';

import { AppIcon } from '../../components/AppIcon';
import { getProfileAvatar } from '../../domain/profile';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';
import { useOptionalProfile } from '../profile/ProfileProvider';
import { categoryLabel } from './data/categories';

const covers = { community: require('../../../assets/news/community.png'), reading: require('../../../assets/news/reading.png') } as const;

export function ArticleCover({ asset }: { asset: string }) {
  const [failed, setFailed] = useState(false);
  const source = Object.hasOwn(covers, asset) ? covers[asset as keyof typeof covers] : undefined;
  return source && !failed ? <Image source={source} accessible accessibilityRole="image"
    accessibilityLabel="Ilustração de demonstração" resizeMode="cover" style={styles.cover} onError={() => setFailed(true)} />
    : <View style={[styles.cover, styles.fallback]}>
      <AppIcon name="info" color={colors.muted} />
      <Text style={[type.small, { color: colors.muted }]}>Imagem indisponível</Text>
    </View>;
}
export function CategoryBadge({ categoryId }: { categoryId: string }) {
  return <View style={styles.badge}><Text style={styles.badgeText}>{categoryLabel(categoryId)}</Text></View>;
}
export function DemoNotice({ detail = false }: { detail?: boolean }) {
  return <View style={styles.notice}>
    <AppIcon name="info" size={20} />
    <View style={styles.flex}>
      <Text style={styles.noticeTitle}>{detail ? 'Conteúdo fictício para demonstração' : 'Demonstração — notícias fictícias'}</Text>
      <Text style={styles.noticeBody}>Exemplos para visualizar o aplicativo. A integração com notícias reais será feita depois.</Text>
    </View>
  </View>;
}
export function NewsLoading({ label }: { label: string }) {
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }} style={styles.loading}>
    <Text style={[type.body, { color: colors.muted }]}>{label}</Text>
    <View style={[styles.skeleton, { height: 140 }]} />
    <View style={[styles.skeleton, { height: 16, width: '80%' }]} />
    <View style={[styles.skeleton, { height: 16, width: '60%' }]} />
  </View>;
}
export function NewsHeader({ onProfile }: { onProfile: () => void }) {
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 480 || fontScale >= 1.4;
  const [failed, setFailed] = useState(false);
  const [focused, setFocused] = useState(false);
  const profileContext = useOptionalProfile();
  const activeProfile = profileContext?.status === 'ready' && profileContext.profileState.sessionMode === 'local'
    ? profileContext.profileState.profile
    : null;
  const avatar = activeProfile ? getProfileAvatar(activeProfile.avatarId) : null;
  return (
    <View style={styles.headerBar}>
      <View style={styles.headerContent}>
        {!failed && (
          <Image
            source={require('../../../assets/figma-make/logo_pet__1_.png')}
            accessible
            accessibilityRole="image"
            accessibilityLabel="PET-TECHSUS"
            resizeMode="contain"
            style={styles.logo}
            onError={() => setFailed(true)}
          />
        )}
        <Text accessibilityRole="header" style={styles.brand}>InfoVida</Text>
        <NotificationsButton />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir perfil"
          onPress={onProfile}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={({ pressed }) => [
            avatar && !compact ? styles.profilePillButton : styles.profile,
            { opacity: pressed ? 0.75 : 1 },
            focused && styles.focus,
          ]}
        >
          {avatar && activeProfile ? (
            <View style={styles.profilePill}>
              <View style={styles.emojiBadge}>
                <Text accessible={false} style={styles.emojiText}>{avatar.emoji}</Text>
              </View>
              {!compact && <Text accessible={false} numberOfLines={1} style={styles.profileName}>
                {activeProfile.name}
              </Text>}
            </View>
          ) : (
            <View style={styles.avatar}>
              <AppIcon name="profile" size={20} color={colors.surface} />
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  flex: { flex: 1 }, cover: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.softBlue },
  fallback: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  badge: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    backgroundColor: colors.softBlue, borderWidth: 1, borderColor: colors.border },
  badgeText: { ...type.caption, fontWeight: '600', color: colors.primary },
  notice: { padding: spacing.lg, backgroundColor: colors.softBlue, borderRadius: radii.field, flexDirection: 'row', gap: spacing.sm },
  noticeTitle: { ...type.small, fontWeight: '700', color: colors.primary },
  noticeBody: { ...type.small, color: colors.body, marginTop: spacing.xs },
  loading: { backgroundColor: colors.surface, borderRadius: radii.card, padding: spacing.xl, gap: spacing.md },
  skeleton: { backgroundColor: colors.softBlue, borderRadius: radii.icon },
  headerBar: {
    width: '100%',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
  },
  logo: { width: 52, height: 52 },
  brand: { ...type.title, color: colors.primary, flex: 1 },
  profile: { width: 48, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  profilePillButton: { minHeight: 48, borderRadius: 24, justifyContent: 'center' },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 40,
    paddingLeft: 6,
    paddingRight: spacing.md,
    borderRadius: 20,
    backgroundColor: colors.softBlue,
    borderWidth: 1,
    borderColor: 'rgba(21,101,192,0.18)',
    maxWidth: 180,
  },
  emojiBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: { fontSize: 16, lineHeight: 20, textAlign: 'center' },
  profileName: { ...type.small, fontWeight: '700', color: colors.primary, flexShrink: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  focus: { outlineWidth: 2, outlineColor: colors.focus },
});
