import { realNewsCategories, type RealNewsCategory } from './news';
import { activitySummary, civilDay } from './activity';
import type { QuizCategory } from './quiz';
import type { QuizAttempt } from '../services/contracts';

export const PROFILE_STORAGE_KEY = 'infovida.profile.v1';
export const PROGRESS_STORAGE_KEY = 'infovida.progress.v1';

export const XP_PER_CORRECT_ANSWER = 10;
export const XP_PER_LEVEL = 500;

export const PROFILE_AVATARS = [
  { id: 'smile', emoji: '🙂', label: 'Sorriso' },
  { id: 'star', emoji: '🌟', label: 'Estrela' },
  { id: 'leaf', emoji: '🌿', label: 'Natureza' },
  { id: 'book', emoji: '📘', label: 'Leitura' },
  { id: 'care', emoji: '💙', label: 'Cuidado' },
  { id: 'sun', emoji: '☀️', label: 'Sol' },
  { id: 'target', emoji: '🎯', label: 'Foco' },
  { id: 'study', emoji: '🎓', label: 'Aprendizado' },
] as const;

export type ProfileAvatarId = (typeof PROFILE_AVATARS)[number]['id'];
export type ProfileSessionMode = 'guest' | 'local';

export interface LocalProfileIdentity {
  readonly name: string;
  readonly avatarId: ProfileAvatarId;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ProfileState {
  readonly sessionMode: ProfileSessionMode;
  readonly profile: LocalProfileIdentity | null;
}

interface StoredProfileEnvelope {
  version: 1;
  sessionMode: ProfileSessionMode;
  profile: LocalProfileIdentity | null;
}

interface StoredProgressEnvelope {
  version: 1;
  attempts: QuizAttempt[];
  readArticleIds: string[];
  articleReads?: ArticleReadRecord[];
}

export function isValidAvatarId(value: unknown): value is ProfileAvatarId {
  return typeof value === 'string' && PROFILE_AVATARS.some(item => item.id === value);
}

export function getProfileAvatar(avatarId: ProfileAvatarId) {
  return PROFILE_AVATARS.find(item => item.id === avatarId) ?? PROFILE_AVATARS[0];
}

export function normalizeProfileName(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

export function validateProfileName(input: string): { valid: true; normalized: string } | { valid: false; error: string } {
  const normalized = normalizeProfileName(input);
  if (normalized.length < 2) {
    return { valid: false, error: 'Informe um nome ou apelido com pelo menos 2 caracteres.' };
  }
  if (normalized.length > 40) {
    return { valid: false, error: 'Use no máximo 40 caracteres no nome ou apelido.' };
  }
  return { valid: true, normalized };
}

function isIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && Number.isFinite(Date.parse(value));
}

export function isLocalProfileIdentity(value: unknown): value is LocalProfileIdentity {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.name !== 'string') return false;
  const checked = validateProfileName(candidate.name);
  return checked.valid && checked.normalized === candidate.name
    && isValidAvatarId(candidate.avatarId)
    && isIsoTimestamp(candidate.createdAt)
    && isIsoTimestamp(candidate.updatedAt);
}

export function defaultProfileState(): ProfileState {
  return { sessionMode: 'guest', profile: null };
}

export function decodeProfileState(raw: string | null): ProfileState {
  if (raw === null) return defaultProfileState();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('JSON de perfil inválido');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('Envelope de perfil inválido');
  const doc = parsed as Record<string, unknown>;
  if (doc.version !== 1) throw new Error('Versão de perfil não suportada');
  if (doc.sessionMode !== 'guest' && doc.sessionMode !== 'local') {
    throw new Error('Modo de sessão inválido');
  }
  if (doc.profile === null) {
    if (doc.sessionMode !== 'guest') throw new Error('Sessão local exige perfil salvo');
    return { sessionMode: 'guest', profile: null };
  }
  if (!isLocalProfileIdentity(doc.profile)) {
    throw new Error('Identidade de perfil inválida');
  }
  return {
    sessionMode: doc.sessionMode,
    profile: { ...doc.profile },
  };
}

export function encodeProfileState(state: ProfileState): string {
  if (state.profile === null && state.sessionMode !== 'guest') {
    throw new Error('Não é possível ativar sessão local sem perfil');
  }
  if (state.profile !== null && !isLocalProfileIdentity(state.profile)) {
    throw new Error('Dados de perfil inválidos');
  }
  const payload: StoredProfileEnvelope = {
    version: 1,
    sessionMode: state.profile ? state.sessionMode : 'guest',
    profile: state.profile ? { ...state.profile } : null,
  };
  return JSON.stringify(payload);
}

export function isDemoContentVersion(version: string): boolean {
  return /^demo(?:$|[-_])/i.test(version.trim());
}

export function isQuizAttempt(value: unknown): value is QuizAttempt {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || !item.id.trim() || item.id.startsWith('demo-')) return false;
  if (typeof item.categoryId !== 'string' || !/^[a-z0-9-]+$/.test(item.categoryId)) return false;
  if (item.mode !== 'category' && item.mode !== 'random') return false;
  if (typeof item.contentVersion !== 'string' || !item.contentVersion.trim() || isDemoContentVersion(item.contentVersion)) {
    return false;
  }
  if (!Number.isInteger(item.totalQuestions) || (item.totalQuestions as number) < 1) return false;
  const total = item.totalQuestions as number;
  if (!Array.isArray(item.questionIds) || item.questionIds.length !== total) return false;
  if (!item.questionIds.every(qId => typeof qId === 'string' && qId.trim().length > 0)) return false;
  if (new Set(item.questionIds).size !== total) return false;
  if (!Number.isInteger(item.correctCount) || (item.correctCount as number) < 0 || (item.correctCount as number) > total) {
    return false;
  }
  if (!Number.isInteger(item.earnedXp) || (item.earnedXp as number) < 0) return false;
  if (!isIsoTimestamp(item.completedAt)) return false;
  if (typeof item.completedLocalDate !== 'string' || civilDay(item.completedLocalDate) === null) return false;
  if (!item.answers || typeof item.answers !== 'object' || Array.isArray(item.answers)) return false;
  const answers = item.answers as Record<string, unknown>;
  const answerKeys = Object.keys(answers);
  if (answerKeys.length !== total) return false;
  for (const qId of item.questionIds as string[]) {
    const chosen = answers[qId];
    if (!Number.isInteger(chosen) || (chosen as number) < 0) return false;
  }
  return true;
}

export interface ArticleReadRecord {
  readonly articleId: string;
  readonly categoryId: RealNewsCategory;
  readonly readAt: string;
  readonly readLocalDate: string;
}

export function isArticleReadRecord(value: unknown): value is ArticleReadRecord {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.articleId === 'string' && item.articleId.trim() === item.articleId
    && item.articleId.length > 0 && !item.articleId.startsWith('demo-')
    && realNewsCategories.includes(item.categoryId as RealNewsCategory)
    && isIsoTimestamp(item.readAt) && new Date(item.readAt).toISOString() === item.readAt
    && typeof item.readLocalDate === 'string' && civilDay(item.readLocalDate) !== null;
}

function validateArticleReads(value: unknown, ids: readonly string[]): ArticleReadRecord[] {
  if (!Array.isArray(value)) throw new Error('Metadados de leitura inválidos');
  const seen = new Set<string>();
  return value.map(item => {
    if (!isArticleReadRecord(item) || !ids.includes(item.articleId) || seen.has(item.articleId)) {
      throw new Error('Metadados de leitura inválidos ou duplicados');
    }
    seen.add(item.articleId);
    return { ...item };
  });
}

export interface ProgressDocument {
  readonly attempts: readonly QuizAttempt[];
  readonly readArticleIds: readonly string[];
  readonly articleReads?: readonly ArticleReadRecord[];
}

export function decodeProgressDocument(raw: string | null): ProgressDocument {
  if (raw === null) return { attempts: [], readArticleIds: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('JSON de progresso inválido');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('Documento de progresso inválido');
  const doc = parsed as Record<string, unknown>;
  if (doc.version !== 1 || !Array.isArray(doc.attempts) || !Array.isArray(doc.readArticleIds)) {
    throw new Error('Formato de progresso incompatível');
  }
  const seenAttemptIds = new Set<string>();
  const attempts: QuizAttempt[] = [];
  for (const candidate of doc.attempts) {
    if (!isQuizAttempt(candidate) || seenAttemptIds.has(candidate.id)) {
      throw new Error('Tentativa salva inválida ou duplicada');
    }
    seenAttemptIds.add(candidate.id);
    attempts.push({
      ...candidate,
      questionIds: [...candidate.questionIds],
      answers: { ...candidate.answers },
    });
  }
  if (!doc.readArticleIds.every(id => typeof id === 'string' && id.trim().length > 0)) {
    throw new Error('Lista de artigos lidos inválida');
  }
  return {
    attempts,
    readArticleIds: [...new Set(doc.readArticleIds as string[])],
    ...(doc.articleReads === undefined ? {} : { articleReads: validateArticleReads(doc.articleReads, doc.readArticleIds as string[]) }),
  };
}

export function encodeProgressDocument(doc: ProgressDocument): string {
  const seen = new Set<string>();
  const normalizedAttempts = doc.attempts.map(attempt => {
    if (!isQuizAttempt(attempt) || seen.has(attempt.id)) {
      throw new Error('Tentativa de quiz inválida para persistência');
    }
    seen.add(attempt.id);
    return {
      ...attempt,
      questionIds: [...attempt.questionIds],
      answers: { ...attempt.answers },
    };
  });
  const payload: StoredProgressEnvelope = {
    version: 1,
    attempts: normalizedAttempts,
    readArticleIds: [...new Set(doc.readArticleIds.filter(id => id.trim().length > 0))],
    ...(doc.articleReads === undefined ? {} : { articleReads: validateArticleReads(doc.articleReads, doc.readArticleIds) }),
  };
  return JSON.stringify(payload);
}

export function calculateEarnedXp(correctCount: number): number {
  if (!Number.isInteger(correctCount) || correctCount <= 0) return 0;
  return correctCount * XP_PER_CORRECT_ANSWER;
}

export interface LevelProgress {
  readonly level: number;
  readonly totalXp: number;
  readonly xpIntoLevel: number;
  readonly xpForNextLevel: number;
  readonly progressPercent: number;
}

export function calculateLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  const level = 1 + Math.floor(safeXp / XP_PER_LEVEL);
  const xpIntoLevel = safeXp % XP_PER_LEVEL;
  const xpForNextLevel = XP_PER_LEVEL - xpIntoLevel;
  const progressPercent = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);
  return { level, totalXp: safeXp, xpIntoLevel, xpForNextLevel, progressPercent };
}

export interface CategoryQuizStats {
  readonly categoryId: string;
  readonly label: string;
  readonly emoji: string;
  readonly attemptsCount: number;
  readonly correctCount: number;
  readonly totalQuestions: number;
  readonly accuracyPercent: number;
  readonly bestScorePercent: number;
  readonly earnedXp: number;
}

export interface RecentQuizAttemptSummary {
  readonly id: string;
  readonly categoryId: string;
  readonly label: string;
  readonly emoji: string;
  readonly correctCount: number;
  readonly totalQuestions: number;
  readonly scorePercent: number;
  readonly earnedXp: number;
  readonly completedAt: string;
  readonly completedLocalDate: string;
}

export interface QuizProgressSummary {
  readonly totalQuizzes: number;
  readonly totalQuestionsAnswered: number;
  readonly totalCorrectAnswers: number;
  readonly averageScorePercent: number;
  readonly bestScorePercent: number;
  readonly perfectQuizzes: number;
  readonly level: LevelProgress;
  readonly streak: ReturnType<typeof activitySummary>;
  readonly attemptDates: readonly string[];
  readonly byCategory: readonly CategoryQuizStats[];
  readonly recentAttempts: readonly RecentQuizAttemptSummary[];
}

export function formatCivilDatePtBr(civilDate: string): string {
  if (civilDay(civilDate) === null) return civilDate;
  const [year, month, day] = civilDate.split('-');
  return `${day}/${month}/${year}`;
}

export function summarizeQuizProgress(
  attempts: readonly QuizAttempt[],
  categories: readonly Pick<QuizCategory, 'id' | 'label' | 'emoji'>[],
  today: string,
): QuizProgressSummary {
  const categoryMap = new Map<string, { label: string; emoji: string }>(
    categories.map(category => [category.id, { label: category.label, emoji: category.emoji }]),
  );
  categoryMap.set('aleatorio', { label: 'Quiz Aleatório', emoji: '🎲' });

  let totalXp = 0;
  let totalQuestionsAnswered = 0;
  let totalCorrectAnswers = 0;
  let bestScorePercent = 0;
  let perfectQuizzes = 0;

  const grouped = new Map<string, {
    attemptsCount: number;
    correctCount: number;
    totalQuestions: number;
    bestScorePercent: number;
    earnedXp: number;
  }>();

  for (const attempt of attempts) {
    const attemptPercent = Math.round((attempt.correctCount / attempt.totalQuestions) * 100);
    totalXp += attempt.earnedXp;
    totalQuestionsAnswered += attempt.totalQuestions;
    totalCorrectAnswers += attempt.correctCount;
    if (attemptPercent > bestScorePercent) bestScorePercent = attemptPercent;
    if (attempt.correctCount === attempt.totalQuestions) perfectQuizzes += 1;

    const prev = grouped.get(attempt.categoryId) ?? {
      attemptsCount: 0,
      correctCount: 0,
      totalQuestions: 0,
      bestScorePercent: 0,
      earnedXp: 0,
    };
    grouped.set(attempt.categoryId, {
      attemptsCount: prev.attemptsCount + 1,
      correctCount: prev.correctCount + attempt.correctCount,
      totalQuestions: prev.totalQuestions + attempt.totalQuestions,
      bestScorePercent: Math.max(prev.bestScorePercent, attemptPercent),
      earnedXp: prev.earnedXp + attempt.earnedXp,
    });
  }

  const orderedCategoryIds = [
    ...categories.map(c => c.id),
    'aleatorio',
    ...[...grouped.keys()].filter(id => !categoryMap.has(id)),
  ];
  const uniqueCategoryIds = [...new Set(orderedCategoryIds)];

  const byCategory: CategoryQuizStats[] = [];
  for (const categoryId of uniqueCategoryIds) {
    const stats = grouped.get(categoryId);
    if (!stats) continue;
    const meta = categoryMap.get(categoryId) ?? { label: categoryId, emoji: '📋' };
    byCategory.push({
      categoryId,
      label: meta.label,
      emoji: meta.emoji,
      attemptsCount: stats.attemptsCount,
      correctCount: stats.correctCount,
      totalQuestions: stats.totalQuestions,
      accuracyPercent: Math.round((stats.correctCount / stats.totalQuestions) * 100),
      bestScorePercent: stats.bestScorePercent,
      earnedXp: stats.earnedXp,
    });
  }

  const sortedRecent = [...attempts]
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, 5)
    .map(attempt => {
      const meta = categoryMap.get(attempt.categoryId) ?? { label: attempt.categoryId, emoji: '📋' };
      return {
        id: attempt.id,
        categoryId: attempt.categoryId,
        label: meta.label,
        emoji: meta.emoji,
        correctCount: attempt.correctCount,
        totalQuestions: attempt.totalQuestions,
        scorePercent: Math.round((attempt.correctCount / attempt.totalQuestions) * 100),
        earnedXp: attempt.earnedXp,
        completedAt: attempt.completedAt,
        completedLocalDate: attempt.completedLocalDate,
      };
    });

  const attemptDates = attempts.map(a => a.completedLocalDate);
  const averageScorePercent = totalQuestionsAnswered > 0
    ? Math.round((totalCorrectAnswers / totalQuestionsAnswered) * 100)
    : 0;

  return {
    totalQuizzes: attempts.length,
    totalQuestionsAnswered,
    totalCorrectAnswers,
    averageScorePercent,
    bestScorePercent,
    perfectQuizzes,
    level: calculateLevelProgress(totalXp),
    streak: activitySummary(attemptDates, today),
    attemptDates,
    byCategory,
    recentAttempts: sortedRecent,
  };
}
