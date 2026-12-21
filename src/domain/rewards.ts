import { civilDay } from './activity';
import { isArticleReadRecord, isQuizAttempt, summarizeQuizProgress, type ArticleReadRecord } from './profile';
import type { QuizCategory } from './quiz';
import type { QuizAttempt } from '../services/contracts';

export const ACHIEVEMENTS_VERSION = 'quiz-achievements-v1';
const catalogue = [
  { id: 'iniciante', name: 'Primeiros Passos', emoji: '⭐', goal: 1, requirement: 'Complete 1 quiz educativo.', colors: ['#64748B', '#94A3B8'] },
  { id: 'hidratado', name: 'Bem Hidratado', emoji: '💧', goal: 5, requirement: 'Marque 5 notícias diferentes de nutrição como lidas. Esta medalha registra leitura, sem avaliar sua hidratação.', colors: ['#1565C0', '#42A5F5'] },
  { id: 'vacinado', name: 'Pró-Vacinação', emoji: '💉', goal: 1, requirement: 'Complete todas as questões de uma rodada da categoria Vacinação com 100% de acertos. Esta medalha mede conhecimento, sem registrar vacinação.', colors: ['#26C6DA', '#42A5F5'] },
  { id: 'sequencia', name: 'Em Chamas', emoji: '🔥', goal: 7, requirement: 'Conclua ao menos um quiz por dia durante 7 dias seguidos.', colors: ['#EF4444', '#F97316'] },
  { id: 'mestre', name: 'Mestre do Quiz', emoji: '🏆', goal: 25, requirement: 'Complete 25 quizzes educativos.', colors: ['#FFD700', '#FFA000'] },
  { id: 'explorador', name: 'Explorador', emoji: '🗺️', goal: 6, requirement: 'Complete uma rodada inteira em cada uma das 6 categorias do Quiz.', colors: ['#8B5CF6', '#A855F7'] },
  { id: 'perfeccionista', name: 'Perfeccionista', emoji: '🎯', goal: 5, requirement: 'Complete 5 quizzes educativos com 100% de acertos.', colors: ['#1565C0', '#26C6DA'] },
] as const;

export function summarizeRewards(
  attempts: readonly QuizAttempt[], today: string,
  articleReads: readonly ArticleReadRecord[] = [], categories: readonly QuizCategory[] = [],
) {
  const seen = new Set<string>();
  const eligible = [...attempts].filter(isQuizAttempt)
    .filter(attempt => attempt.completedLocalDate <= today)
    .sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt) || a.id.localeCompare(b.id))
    .filter(attempt => {
      if (seen.has(attempt.id)) return false;
      seen.add(attempt.id);
      return true;
    });
  const readIds = new Set<string>();
  const nutrition = [...articleReads].filter(isArticleReadRecord)
    .filter(read => read.categoryId === 'nutrition' && read.readLocalDate <= today)
    .sort((a, b) => Date.parse(a.readAt) - Date.parse(b.readAt) || a.articleId.localeCompare(b.articleId))
    .filter(read => {
      if (readIds.has(read.articleId)) return false;
      readIds.add(read.articleId);
      return true;
    });
  const completeCategory = (attempt: QuizAttempt) => {
    const category = categories.find(item => item.id === attempt.categoryId);
    return attempt.mode === 'category' && attempt.contentVersion === 'literacy-v1' && category
      && attempt.questionIds.length === category.questionIds.length
      && category.questionIds.every(id => attempt.questionIds.includes(id));
  };
  const vaccinated = eligible.filter(a => a.categoryId === 'vacinacao' && completeCategory(a) && a.correctCount === a.totalQuestions);
  const perfect = eligible.filter(a => a.correctCount === a.totalQuestions);
  const explored = new Set<string>();
  let exploredDate: string | undefined;
  for (const attempt of eligible) {
    if (completeCategory(attempt)) explored.add(attempt.categoryId);
    if (explored.size === 6 && !exploredDate) exploredDate = attempt.completedLocalDate;
  }
  const dates = [...new Set(eligible.map(a => a.completedLocalDate))].sort();
  let previous = -Infinity;
  let run = 0;
  let streakDate: string | undefined;
  for (const date of dates) {
    const number = civilDay(date)!;
    run = number === previous + 1 ? run + 1 : 1;
    if (run === 7 && !streakDate) streakDate = date;
    previous = number;
  }
  const summary = summarizeQuizProgress(eligible, categories, today);
  const progress = {
    iniciante: { current: eligible.length, earnedDate: eligible[0]?.completedLocalDate },
    hidratado: { current: nutrition.length, earnedDate: nutrition[4]?.readLocalDate },
    vacinado: { current: vaccinated.length, earnedDate: vaccinated[0]?.completedLocalDate },
    sequencia: { current: summary.streak.record, earnedDate: streakDate },
    mestre: { current: eligible.length, earnedDate: eligible[24]?.completedLocalDate },
    explorador: { current: explored.size, earnedDate: exploredDate },
    perfeccionista: { current: perfect.length, earnedDate: perfect[4]?.completedLocalDate },
  };
  const achievements = catalogue.map(item => ({ ...item, ...progress[item.id], current: Math.min(item.goal, progress[item.id].current) }));
  return { ...summary, achievements, earnedCount: achievements.filter(item => item.earnedDate).length };
}
