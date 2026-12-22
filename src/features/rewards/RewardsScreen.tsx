import { literacyQuizCategories } from '../quiz/data/literacyQuiz';
import { router } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { GradientButton, ProgressBar } from '../../components/controls';
import { EmptyState, InlineNotice } from '../../components/feedback';
import { BrandHeader, Screen, SurfaceCard } from '../../components/layout';
import { summarizeRewards } from '../../domain/rewards';
import { useLocalDate } from '../../hooks/useLocalDate';
import { AppTabBar } from '../../navigation/AppTabBar';
import { TabButton } from '../../navigation/TabButton';
import { appTabs } from '../../navigation/tabs';
import { colors, spacing, type } from '../../theme/tokens';
import { useProfile } from '../profile/ProfileProvider';
import { AchievementCard } from './AchievementCard';

export function RewardsScreen() {
  const { status, attempts, articleReads, reload, errorMessage } = useProfile();
  const today = useLocalDate();
  const { width, fontScale } = useWindowDimensions();
  const summary = status === 'ready' ? summarizeRewards(attempts, today, articleReads, literacyQuizCategories) : null;
  return <Screen header={<BrandHeader title="Recompensas" subtitle="Continue evoluindo!" icon="trophy" />}
    footer={<AppTabBar>{appTabs.map(tab => <TabButton key={tab.name} label={tab.label} icon={tab.icon}
      isFocused={tab.name === 'profile'} onPress={() => router.dismissTo(tab.href)} />)}</AppTabBar>}>
    <GradientButton label="Voltar ao Perfil" variant="secondary" onPress={() => router.dismissTo('/profile')} />
    {status === 'loading' && <Text accessibilityRole="progressbar" accessibilityLabel="Carregando recompensas">Carregando recompensas…</Text>}
    {status === 'error' && <EmptyState title="Não foi possível carregar recompensas" message={errorMessage ?? 'Seus dados não foram alterados.'}
      action={{ label: 'Tentar novamente', onPress: () => { void reload(); } }} />}
    {summary && <>
      <SurfaceCard>
        <Text style={styles.title}>{summary.level.totalXp} XP Total</Text>
        <Text style={styles.title}>Nível {summary.level.level}</Text>
        <Text style={styles.body}>Faltam {summary.level.xpForNextLevel} XP para o próximo nível</Text>
        <ProgressBar value={summary.level.progressPercent} label="Progresso para o próximo nível" />
        <Text style={styles.body}>{summary.streak.current} dias seguidos</Text>
        <Text style={styles.body}>{summary.earnedCount} de {summary.achievements.length} conquistas</Text>
      </SurfaceCard>
      {summary.totalQuizzes === 0 && <InlineNotice message="Complete quizzes educativos ou marque notícias de nutrição como lidas para acompanhar suas conquistas." />}
      <Text accessibilityRole="header" style={styles.title}>Suas Conquistas</Text>
      <View style={styles.grid}>{summary.achievements.map(achievement =>
        <View key={achievement.id} style={{ flexBasis: width < 360 || fontScale >= 1.4 ? '100%' : '45%', flexGrow: 1 }}>
          <AchievementCard achievement={achievement} />
        </View>)}</View>
      <InlineNotice message="Medalhas educativas, sem bônus de XP ou prêmios materiais. Seu progresso fica neste aparelho; zerar o histórico do Quiz remove as medalhas de quizzes e preserva a medalha de leituras." />
    </>}
  </Screen>;
}
const styles = StyleSheet.create({
  title: { ...type.section, color: colors.title }, body: { ...type.body, color: colors.body },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
});
