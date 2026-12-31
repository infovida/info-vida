import { summarizeRewards } from '../../domain/rewards';
import { AchievementCard } from '../rewards/AchievementCard';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../../components/AppIcon';
import { GradientButton, ProgressBar } from '../../components/controls';
import { ConfirmDialog, EmptyState, InlineNotice } from '../../components/feedback';
import { GradientSurface, SurfaceCard } from '../../components/layout';
import { StreakCalendar } from '../../components/StreakCalendar';
import {
  formatCivilDatePtBr,
  getProfileAvatar,
  type ProfileAvatarId,
} from '../../domain/profile';
import { useLocalDate } from '../../hooks/useLocalDate';
import { cardShadow, colors, layout, radii, spacing, type } from '../../theme/tokens';
import { literacyQuizCategories } from '../quiz/data/literacyQuiz';
import { aboutInfoVida } from './data/aboutInfoVida';
import { ProfileEditorModal } from './ProfileEditorModal';
import { useProfile } from './ProfileProvider';

function InstitutionLogo({ source, label }: { source: ImageSourcePropType; label: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <View style={styles.logoFallback}>
      <Text style={styles.logoFallbackText}>{label}</Text>
    </View>
  ) : (
    <Image
      source={source}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      resizeMode="contain"
      style={styles.institutionLogo}
      onError={() => setFailed(true)}
    />
  );
}

function AboutInfoVidaCard() {
  return (
    <SurfaceCard>
      <View style={styles.sectionHeader}>
        <AppIcon name="info" size={22} color={colors.primary} />
        <Text accessibilityRole="header" style={styles.sectionTitle}>Sobre o InfoVida</Text>
      </View>

      <GradientSurface tone="action" readable style={styles.aboutBanner}>
        <View style={styles.aboutBrandRow}>
          <View style={styles.aboutLogoBox}>
            <InstitutionLogo
              source={require('../../../assets/figma-make/logo_pet__1_.png')}
              label="PET-TECHSUS"
            />
          </View>
          <View style={styles.flex}>
            <Text style={styles.aboutBrandTitle}>{aboutInfoVida.name}</Text>
            <Text style={styles.aboutBrandTagline}>{aboutInfoVida.tagline}</Text>
          </View>
        </View>
      </GradientSurface>

      <Text style={styles.bodyText}>{aboutInfoVida.description}</Text>
      <InlineNotice message={aboutInfoVida.privacyNote} />
      <GradientButton label="Política de privacidade" variant="secondary" onPress={() => router.push('/privacy')} />
      <Text style={styles.captionText}>{aboutInfoVida.disclaimer}</Text>

      <View style={styles.institutionList}>
        <View style={styles.institutionItem}>
          <Text style={styles.institutionRole}>{aboutInfoVida.institutions[0].role}</Text>
          <View style={styles.institutionLogoContainer}>
            <InstitutionLogo
              source={require('../../../assets/figma-make/Unifal.png')}
              label="UNIFAL-MG"
            />
          </View>
          <Text style={styles.institutionName}>{aboutInfoVida.institutions[0].name}</Text>
          <Text style={styles.captionText}>{aboutInfoVida.institutions[0].detail}</Text>
        </View>

        <View style={styles.institutionItem}>
          <Text style={styles.institutionRole}>{aboutInfoVida.institutions[1].role}</Text>
          <View style={styles.institutionLogoContainer}>
            <InstitutionLogo
              source={require('../../../assets/figma-make/Captura_de_tela_2026-07-07_172314.png')}
              label="Ministério da Saúde"
            />
          </View>
          <Text style={styles.institutionName}>{aboutInfoVida.institutions[1].name}</Text>
          <Text style={styles.captionText}>{aboutInfoVida.institutions[1].detail}</Text>
        </View>
      </View>
    </SurfaceCard>
  );
}

export function ProfileScreen({ today: suppliedToday }: { today?: string }) {
  const { width, fontScale } = useWindowDimensions();
  const singleColumn = width < 360 || fontScale >= 1.4;
  const {
    status,
    errorMessage,
    profileState,
    attempts,
    readArticleIds,
    articleReads,
    reload,
    saveIdentity,
    setSessionMode,
    clearQuizHistory,
  } = useProfile();

  const clockToday = useLocalDate();
  const [editorVisible, setEditorVisible] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string>();
  const [confirmClearVisible, setConfirmClearVisible] = useState(false);
  const [clearBusy, setClearBusy] = useState(false);
  const [clearError, setClearError] = useState<string>();


  const effectiveToday = suppliedToday ?? clockToday;
  const savedProfile = status === 'ready' ? profileState.profile : null;
  const isLocalActive = status === 'ready' && profileState.sessionMode === 'local' && savedProfile !== null;
  const activeAvatar = isLocalActive && savedProfile ? getProfileAvatar(savedProfile.avatarId) : null;

  const rewards = status === 'ready' ? summarizeRewards(attempts, effectiveToday, articleReads, literacyQuizCategories) : null;
  const summary = rewards;

  const handleSaveIdentity = async (input: { name: string; avatarId: ProfileAvatarId }) => {
    setActionError(undefined);
    await saveIdentity(input);
    setEditorVisible(false);
  };

  const handleSessionSwitch = async (nextMode: 'local' | 'guest') => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionError(undefined);
    try {
      await setSessionMode(nextMode);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Não foi possível alterar o modo do perfil.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmClear = async () => {
    if (clearBusy) return;
    setClearBusy(true);
    setClearError(undefined);
    try {
      await clearQuizHistory();
      setConfirmClearVisible(false);
    } catch (err) {
      setClearError(err instanceof Error ? err.message : 'Não foi possível zerar o histórico neste aparelho.');
    } finally {
      setClearBusy(false);
    }
  };

  const header = (
    <GradientSurface tone="brand" readable style={styles.hero}>
      <View style={styles.heroContent}>
        <View style={styles.avatarBox}>
          {activeAvatar ? (
            <Text accessible={false} style={styles.avatarEmoji}>{activeAvatar.emoji}</Text>
          ) : (
            <AppIcon name="profile" size={40} color={colors.primary} />
          )}
        </View>
        <View style={styles.identityBlock}>
          <Text accessibilityRole="header" style={styles.heroTitle}>
            {isLocalActive && savedProfile ? savedProfile.name : 'Bem-vindo, visitante'}
          </Text>
          <Text style={styles.heroSubtitle}>
            {isLocalActive
              ? 'Perfil local ativo • Progresso salvo apenas neste celular'
              : 'Progresso salvo neste aparelho • Sem senha ou servidor'}
          </Text>
        </View>

        {status === 'ready' && (
          <View style={styles.heroActions}>
            {!savedProfile && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Identificar meu perfil"
                onPress={() => setEditorVisible(true)}
                style={({ pressed }) => [styles.heroPrimaryPill, pressed && { opacity: 0.85 }]}
              >
                <AppIcon name="edit" size={18} color={colors.primary} />
                <Text style={styles.heroPrimaryPillText}>Identificar meu perfil</Text>
              </Pressable>
            )}

            {savedProfile && !isLocalActive && (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Entrar como ${savedProfile.name}`}
                  accessibilityState={{ disabled: actionBusy }}
                  disabled={actionBusy}
                  onPress={() => { void handleSessionSwitch('local'); }}
                  style={({ pressed }) => [styles.heroPrimaryPill, pressed && { opacity: 0.85 }, actionBusy && { opacity: 0.6 }]}
                >
                  <AppIcon name="profile" size={18} color={colors.primary} />
                  <Text style={styles.heroPrimaryPillText}>Entrar como {savedProfile.name}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Editar perfil"
                  accessibilityState={{ disabled: actionBusy }}
                  disabled={actionBusy}
                  onPress={() => setEditorVisible(true)}
                  style={({ pressed }) => [styles.heroSecondaryPill, pressed && { opacity: 0.85 }]}
                >
                  <AppIcon name="edit" size={18} color={colors.surface} />
                  <Text style={styles.heroSecondaryPillText}>Editar perfil</Text>
                </Pressable>
              </>
            )}

            {isLocalActive && (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Editar perfil"
                  accessibilityState={{ disabled: actionBusy }}
                  disabled={actionBusy}
                  onPress={() => setEditorVisible(true)}
                  style={({ pressed }) => [styles.heroPrimaryPill, pressed && { opacity: 0.85 }]}
                >
                  <AppIcon name="edit" size={18} color={colors.primary} />
                  <Text style={styles.heroPrimaryPillText}>Editar perfil</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Modo visitante"
                  accessibilityState={{ disabled: actionBusy }}
                  disabled={actionBusy}
                  onPress={() => { void handleSessionSwitch('guest'); }}
                  style={({ pressed }) => [styles.heroSecondaryPill, pressed && { opacity: 0.85 }, actionBusy && { opacity: 0.6 }]}
                >
                  <Text style={styles.heroSecondaryPillText}>Modo visitante</Text>
                </Pressable>
              </>
            )}
          </View>
        )}
      </View>
    </GradientSurface>
  );

  return (
    <>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
        <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {header}
          <View style={styles.pageBody}>
            {actionError && <InlineNotice tone="error" message={actionError} />}

        {status === 'loading' && (
          <SurfaceCard>
            <View accessible accessibilityRole="progressbar" accessibilityLabel="Carregando seu perfil e pontuações">
              <Text style={styles.bodyText}>Carregando suas estatísticas locais…</Text>
            </View>
          </SurfaceCard>
        )}

        {status === 'error' && (
          <EmptyState
            title="Não foi possível carregar seu progresso"
            message={errorMessage ?? 'Seus dados salvos não foram alterados. Tente novamente.'}
            action={{ label: 'Tentar novamente', onPress: () => { void reload(); } }}
          />
        )}

        {status === 'ready' && summary && (
          <>
            <SurfaceCard>
              <View style={styles.sectionHeader}>
                <AppIcon name="home" size={22} color={colors.primary} />
                <Text accessibilityRole="header" style={styles.sectionTitle}>Suas leituras</Text>
              </View>
              <Text style={styles.levelTitle}>
                {readArticleIds.length} {readArticleIds.length === 1 ? 'notícia lida' : 'notícias lidas'}
              </Text>
              <Text style={styles.bodyText}>
                {readArticleIds.length === 0
                  ? 'Depois de ler uma notícia na fonte, marque-a como lida para acompanhar suas leituras aqui.'
                  : 'Notícias que você marcou como lidas neste aparelho. Cada notícia conta uma vez.'}
              </Text>
              <GradientButton label="Explorar notícias" variant="secondary" icon="home" onPress={() => router.navigate('/home')} />
            </SurfaceCard>

            <SurfaceCard>
              <View style={styles.activityTopRow}>
                <View style={styles.sectionHeader}>
                  <AppIcon name="trophy" size={22} color={colors.primary} />
                  <Text accessibilityRole="header" style={styles.sectionTitle}>Sua atividade no Quiz</Text>
                </View>
                <View style={styles.xpBadge}>
                  <Text style={styles.xpBadgeText}>{summary.level.totalXp} XP</Text>
                </View>
              </View>

              <View style={styles.levelBox}>
                <View style={styles.levelHeaderRow}>
                  <Text style={styles.levelTitle}>Nível {summary.level.level}</Text>
                  <Text style={styles.captionText}>
                    Faltam {summary.level.xpForNextLevel} XP para o nível {summary.level.level + 1}
                  </Text>
                </View>
                <ProgressBar
                  value={summary.level.progressPercent}
                  label="Progresso para o próximo nível"
                />
              </View>

              <View style={styles.metricsGrid}>
                <GradientSurface
                  gradientColors={['#1565C0', '#42A5F5']}
                  readable
                  style={[styles.metricCard, { width: singleColumn ? '100%' : '48%' }]}
                >
                  <Text style={styles.metricValue}>{summary.totalQuizzes}</Text>
                  <Text style={styles.metricLabel}>Quizzes feitos</Text>
                  <Text style={styles.metricDetail}>
                    {summary.totalQuestionsAnswered} {summary.totalQuestionsAnswered === 1 ? 'questão' : 'questões'}
                  </Text>
                </GradientSurface>

                <GradientSurface
                  gradientColors={['#0277BD', '#26C6DA']}
                  readable
                  style={[styles.metricCard, { width: singleColumn ? '100%' : '48%' }]}
                >
                  <Text style={styles.metricValue}>{summary.averageScorePercent}%</Text>
                  <Text style={styles.metricLabel}>Taxa de acertos</Text>
                  <Text style={styles.metricDetail}>
                    {summary.totalCorrectAnswers} {summary.totalCorrectAnswers === 1 ? 'acerto' : 'acertos'}
                  </Text>
                </GradientSurface>

                <GradientSurface
                  gradientColors={['#2E7D32', '#66BB6A']}
                  readable
                  style={[styles.metricCard, { width: singleColumn ? '100%' : '48%' }]}
                >
                  <Text style={styles.metricValue}>
                    {summary.totalQuizzes > 0 ? `${summary.bestScorePercent}%` : '—'}
                  </Text>
                  <Text style={styles.metricLabel}>Melhor nota</Text>
                  <Text style={styles.metricDetail}>
                    {summary.perfectQuizzes} com 100%
                  </Text>
                </GradientSurface>

                <GradientSurface
                  gradientColors={['#E65100', '#FFA726']}
                  readable
                  style={[styles.metricCard, { width: singleColumn ? '100%' : '48%' }]}
                >
                  <Text accessibilityLabel={`Sequência atual: ${summary.streak.current} dias`} style={styles.metricValue}>{summary.streak.current}</Text>
                  <Text style={styles.metricLabel}>Dias seguidos</Text>
                  <Text style={styles.metricDetail}>
                    Recorde: {summary.streak.record} {summary.streak.record === 1 ? 'dia' : 'dias'}
                  </Text>
                </GradientSurface>
              </View>

              {summary.totalQuizzes === 0 && (
                <>
                  <InlineNotice message="Nenhum quiz concluído ainda neste aparelho. Complete uma rodada educativa para registrar sua primeira pontuação!" />
                  <GradientButton
                    label="Começar um Quiz"
                    icon="quiz"
                    onPress={() => router.navigate('/quiz')}
                  />
                </>
              )}
            </SurfaceCard>

            {rewards && <SurfaceCard>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Suas Conquistas</Text>
              <Text style={styles.bodyText}>{rewards.earnedCount} de {rewards.achievements.length} conquistas</Text>
              {rewards.achievements.slice(0, 3).map(achievement => <AchievementCard key={achievement.id} achievement={achievement} />)}
              <GradientButton label="Ver Recompensas" icon="trophy" onPress={() => router.push('/rewards')} />
            </SurfaceCard>}

            <SurfaceCard>
              <View style={styles.sectionHeader}>
                <AppIcon name="flame" size={22} color={colors.orange} />
                <Text accessibilityRole="header" style={styles.sectionTitle}>Sequência de estudo</Text>
              </View>
              <StreakCalendar dates={summary.attemptDates} today={effectiveToday} />
            </SurfaceCard>

            <SurfaceCard>
              <View style={styles.sectionHeader}>
                <AppIcon name="quiz" size={22} color={colors.primary} />
                <Text accessibilityRole="header" style={styles.sectionTitle}>Desempenho por categoria</Text>
              </View>

              {summary.byCategory.length === 0 ? (
                <Text style={styles.bodyText}>
                  Seu desempenho detalhado por tema aparecerá aqui após concluir seu primeiro quiz educativo.
                </Text>
              ) : (
                <View style={styles.categoryList}>
                  {summary.byCategory.map(item => (
                    <View key={item.categoryId} style={styles.categoryRow}>
                      <View style={styles.categoryTopRow}>
                        <View style={styles.categoryTitleRow}>
                          <Text accessible={false} style={styles.categoryEmoji}>{item.emoji}</Text>
                          <View style={styles.flex}>
                            <Text style={styles.categoryName}>{item.label}</Text>
                            <Text style={styles.captionText}>
                              {item.attemptsCount} {item.attemptsCount === 1 ? 'quiz feito' : 'quizzes feitos'} • +{item.earnedXp} XP
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.categoryPercent}>{item.accuracyPercent}%</Text>
                      </View>
                      <ProgressBar
                        value={item.accuracyPercent}
                        label={`Aproveitamento em ${item.label}`}
                      />
                      <Text style={styles.captionText}>
                        {item.correctCount} de {item.totalQuestions} acertos • Melhor rodada: {item.bestScorePercent}%
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </SurfaceCard>

            {summary.recentAttempts.length > 0 && (
              <SurfaceCard>
                <View style={styles.sectionHeader}>
                  <AppIcon name="clock" size={22} color={colors.primary} />
                  <Text accessibilityRole="header" style={styles.sectionTitle}>Últimos quizzes realizados</Text>
                </View>

                <View style={styles.recentList}>
                  {summary.recentAttempts.map(attempt => (
                    <View key={attempt.id} style={styles.recentItem}>
                      <Text accessible={false} style={styles.categoryEmoji}>{attempt.emoji}</Text>
                      <View style={styles.flex}>
                        <Text style={styles.categoryName}>{attempt.label}</Text>
                        <Text style={styles.captionText}>
                          {formatCivilDatePtBr(attempt.completedLocalDate)} • {attempt.correctCount} de {attempt.totalQuestions} ({attempt.scorePercent}%)
                        </Text>
                      </View>
                      <View style={styles.recentXpPill}>
                        <Text style={styles.recentXpText}>+{attempt.earnedXp} XP</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <GradientButton
                  label="Zerar histórico de quizzes"
                  variant="secondary"
                  icon="trash"
                  onPress={() => {
                    setClearError(undefined);
                    setConfirmClearVisible(true);
                  }}
                />
              </SurfaceCard>
            )}
          </>
        )}

            <AboutInfoVidaCard />
          </View>
        </ScrollView>
      </SafeAreaView>

      <ProfileEditorModal
        visible={editorVisible}
        initialProfile={savedProfile}
        submitLabel="Salvar perfil"
        onClose={() => setEditorVisible(false)}
        onSave={handleSaveIdentity}
      />

      <ConfirmDialog
        visible={confirmClearVisible}
        title="Zerar histórico de quizzes?"
        message="As pontuações, sequências e conquistas de quizzes serão apagadas. Seu nome, avatar, leituras e conquistas de leituras serão mantidos."
        confirmLabel="Zerar histórico"
        cancelLabel="Cancelar"
        destructive
        busy={clearBusy}
        error={clearError}
        onCancel={() => {
          if (!clearBusy) {
            setConfirmClearVisible(false);
            setClearError(undefined);
          }
        }}
        onConfirm={() => { void handleConfirmClear(); }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1 },
  pageBody: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  hero: { width: '100%', paddingHorizontal: spacing.xl, paddingVertical: spacing.xxl },
  heroContent: {
    width: '100%',
    maxWidth: layout.maxWidth - 40,
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarBox: {
    ...cardShadow,
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 42 },
  identityBlock: { alignItems: 'center', gap: spacing.xs },
  heroTitle: { ...type.title, color: colors.surface, textAlign: 'center' },
  heroSubtitle: { ...type.small, color: colors.surface, textAlign: 'center' },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  heroPrimaryPill: {
    minHeight: layout.minTouch,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.button,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  heroPrimaryPillText: { ...type.small, fontWeight: '700', color: colors.primary },
  heroSecondaryPill: {
    minHeight: layout.minTouch,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.surface,
    backgroundColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  heroSecondaryPillText: { ...type.small, fontWeight: '700', color: colors.surface },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
  sectionTitle: { ...type.section, color: colors.title, flexShrink: 1 },
  activityTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  xpBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 99,
    backgroundColor: colors.softBlue,
    borderWidth: 1,
    borderColor: colors.border,
  },
  xpBadgeText: { ...type.small, fontWeight: '700', color: colors.primary },
  levelBox: {
    backgroundColor: colors.background,
    borderRadius: radii.field,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  levelHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  levelTitle: { ...type.subtitle, fontWeight: '700', color: colors.primary },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metricCard: {
    borderRadius: radii.field,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  metricValue: { ...type.title, color: colors.surface },
  metricLabel: { ...type.caption, fontWeight: '700', color: colors.surface },
  metricDetail: { ...type.caption, color: colors.surface },
  bodyText: { ...type.body, color: colors.body },
  captionText: { ...type.caption, color: colors.muted },
  categoryList: { gap: spacing.lg },
  categoryRow: {
    padding: spacing.md,
    borderRadius: radii.field,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  categoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  categoryTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  categoryEmoji: { fontSize: 26 },
  categoryName: { ...type.label, fontWeight: '700', color: colors.title },
  categoryPercent: { ...type.subtitle, fontWeight: '700', color: colors.primary },
  recentList: { gap: spacing.sm },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.field,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recentXpPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 99,
    backgroundColor: colors.softBlue,
  },
  recentXpText: { ...type.caption, fontWeight: '700', color: colors.primary },
  aboutBanner: { borderRadius: radii.field, padding: spacing.lg },
  aboutBrandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  aboutLogoBox: {
    width: 56,
    height: 56,
    borderRadius: radii.icon,
    backgroundColor: colors.surface,
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutBrandTitle: { ...type.title, color: colors.surface },
  aboutBrandTagline: { ...type.caption, color: colors.surface, marginTop: spacing.xs },
  institutionList: { gap: spacing.md },
  institutionItem: {
    padding: spacing.lg,
    borderRadius: radii.field,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  institutionRole: { ...type.caption, fontWeight: '700', color: colors.primary },
  institutionLogoContainer: {
    backgroundColor: colors.surface,
    borderRadius: radii.icon,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  institutionLogo: { width: '100%', height: 40 },
  institutionName: { ...type.small, fontWeight: '700', color: colors.title },
  logoFallback: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  logoFallbackText: { ...type.caption, fontWeight: '700', color: colors.primary, textAlign: 'center' },
});
