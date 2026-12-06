import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { GradientButton } from '../../components/controls';
import { EmptyState, InlineNotice } from '../../components/feedback';
import { GradientSurface, SurfaceCard } from '../../components/layout';
import { StreakCalendar } from '../../components/StreakCalendar';
import { calculateEarnedXp } from '../../domain/profile';
import { demoQuizResult } from '../../domain/quizSession';
import { colors, radii, spacing, type } from '../../theme/tokens';
import { useOptionalProfile } from '../profile/ProfileProvider';
import { literacyQuizCategories, literacyQuizQuestions } from './data/literacyQuiz';
import { QuizFrame } from './QuizComponents';
import { useQuizSessions } from './QuizSessionProvider';

export function QuizResultScreen({ attemptId }: { attemptId: string }) {
  const profile = useOptionalProfile();
  const { sessions, persistence, start, retrySaveAttempt } = useQuizSessions();
  const session = sessions[attemptId];
  const sessionResult = session ? demoQuizResult(session) : null;
  const confirmedAttempt = profile?.attempts.find(item => item.id === attemptId);
  const storedAttempt = confirmedAttempt ?? persistence[attemptId]?.attempt ?? null;

  const isDemo = session ? session.isDemo : false;
  const hasDisplayResult = Boolean((session && sessionResult) || storedAttempt);

  useFocusEffect(useCallback(() => {
    setStatusBarStyle(hasDisplayResult ? 'light' : 'dark');
    return () => setStatusBarStyle('dark');
  }, [hasDisplayResult]));

  const opening = useRef(false);
  const [error, setError] = useState(false);
  const [retryingSave, setRetryingSave] = useState(false);

  const repeat = () => {
    if (opening.current) return;
    opening.current = true;
    setError(false);
    try {
      if (session) {
        const sessionId = start(session.category, session.pool, session.mode);
        router.replace({ pathname: '/quiz/session', params: { sessionId } });
        return;
      }
      if (storedAttempt) {
        if (storedAttempt.mode === 'random') {
          const sessionId = start(
            {
              id: 'aleatorio',
              label: 'Aleatório',
              emoji: '🎲',
              gradientColors: [colors.primary, colors.accent],
              questionIds: literacyQuizQuestions.map(q => q.id),
            },
            literacyQuizQuestions,
            'random',
          );
          router.replace({ pathname: '/quiz/session', params: { sessionId } });
          return;
        }
        const category = literacyQuizCategories.find(item => item.id === storedAttempt.categoryId);
        if (category) {
          const pool = category.questionIds.map(id => literacyQuizQuestions.find(q => q.id === id)!);
          const sessionId = start(category, pool, 'category');
          router.replace({ pathname: '/quiz/session', params: { sessionId } });
          return;
        }
      }
      opening.current = false;
      setError(true);
    } catch {
      opening.current = false;
      setError(true);
    }
  };

  const handleRetrySave = async () => {
    if (retryingSave) return;
    setRetryingSave(true);
    try {
      await retrySaveAttempt(attemptId);
    } finally {
      setRetryingSave(false);
    }
  };

  if (!hasDisplayResult) {
    return (
      <QuizFrame>
        <EmptyState
          title="Resultado não disponível"
          message="Escolha uma categoria para começar uma nova rodada."
          action={{ label: 'Categorias', onPress: () => router.dismissTo('/quiz') }}
        />
      </QuizFrame>
    );
  }

  const correct = sessionResult ? sessionResult.correct : storedAttempt!.correctCount;
  const total = sessionResult ? sessionResult.total : storedAttempt!.totalQuestions;
  const percentage = sessionResult ? sessionResult.percentage : Math.round((correct / total) * 100);
  const categoryLabel = session
    ? session.category.label
    : storedAttempt?.categoryId === 'aleatorio'
      ? 'Aleatório'
      : literacyQuizCategories.find(item => item.id === storedAttempt?.categoryId)?.label ?? storedAttempt!.categoryId;
  const earnedXp = storedAttempt ? storedAttempt.earnedXp : calculateEarnedXp(correct);
  const saveState = persistence[attemptId];
  const saved = saveState?.status === 'saved' || Boolean(confirmedAttempt);

  return (
    <QuizFrame result>
      <SurfaceCard>
        <GradientSurface tone="education" readable style={styles.medal}>
          <AppIcon name="trophy" size={40} color={colors.surface} />
        </GradientSurface>
        <Text accessibilityRole="header" style={styles.title}>
          {percentage === 100 ? 'Excelente!' : percentage >= 50 ? 'Muito bem!' : 'Continue aprendendo!'}
        </Text>
        <Text style={styles.subtitle}>Quiz de {categoryLabel} concluído</Text>
        <GradientSurface readable tone="action" style={styles.score}>
          <Text style={styles.scoreLabel}>Pontuação final</Text>
          {isDemo ? (
            <>
              <Text style={styles.scoreNumber}>{correct} de {total}</Text>
              <Text style={styles.scoreLabel}>{percentage}% de acertos</Text>
            </>
          ) : (
            <>
              <Text style={styles.scoreNumber}>+{earnedXp} XP</Text>
              <Text style={styles.scoreCaption}>XP (Pontos de Experiência)</Text>
              <Text style={styles.scoreLabel}>{correct} de {total} acertos • {percentage}%</Text>
            </>
          )}
        </GradientSurface>

        {isDemo ? (
          <>
            <InlineNotice message="Resultado de demonstração — progresso não salvo" />
            <Text style={styles.subtitle}>Esta rodada não concede XP, conquistas ou sequência de dias.</Text>
          </>
        ) : saveState?.status === 'error' ? (
          <>
            <InlineNotice
              tone="error"
              message={saveState.errorMessage ?? 'Não foi possível salvar esta pontuação no aparelho.'}
            />
            <GradientButton label="Salvar pontuação novamente" onPress={() => { void handleRetrySave(); }} loading={retryingSave} />
          </>
        ) : !saved ? (
          <InlineNotice message="Salvando pontuação neste aparelho. Aguarde antes de fechar o aplicativo." />
        ) : (
          <>
            {profile?.status === 'ready' && (
              <StreakCalendar dates={profile.attempts.map(item => item.completedLocalDate)} compact />
            )}
            <InlineNotice
              tone="success"
              message="Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil."
            />
          </>
        )}

        {error && <InlineNotice tone="error" message="Não foi possível abrir outra rodada. Tente novamente." />}
        <GradientButton label="Categorias" variant="secondary" onPress={() => router.dismissTo('/quiz')} />
        <GradientButton label="Repetir" onPress={repeat} />
        {!isDemo && (
          <GradientButton label="Ver meu perfil" variant="secondary" icon="profile" onPress={() => router.dismissTo('/profile')} />
        )}
        <GradientButton label="Voltar para o início" variant="secondary" icon="home" onPress={() => router.dismissTo('/home')} />
      </SurfaceCard>
    </QuizFrame>
  );
}

const styles = StyleSheet.create({
  medal: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.softBlue, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { ...type.display, color: colors.primary, textAlign: 'center' },
  subtitle: { ...type.small, color: colors.muted, textAlign: 'center' },
  score: { borderRadius: radii.field, overflow: 'hidden', padding: spacing.lg, gap: spacing.xs },
  scoreLabel: { ...type.small, color: colors.surface, textAlign: 'center', fontWeight: '600' },
  scoreCaption: { ...type.caption, color: colors.surface, textAlign: 'center' },
  scoreNumber: { ...type.score, color: colors.surface, textAlign: 'center' },
});
