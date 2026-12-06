import type { QuizCategory, QuizQuestion } from '../../domain/quiz';
import { isDemoQuizQuestion, isScoredQuizQuestion } from '../../domain/quizSession';
import type { QuizRepository } from '../../services/contracts';
import { literacyQuizCategories, literacyQuizQuestions } from './data/literacyQuiz';

export function decodeQuizCatalogue(categories: unknown, questions: unknown) {
  if (!Array.isArray(categories) || !Array.isArray(questions)) throw new Error('Catálogo inválido');
  if (!questions.length) {
    if (categories.some((c: unknown) => !c || typeof c !== 'object' || !Array.isArray((c as Record<string, unknown>).questionIds) || ((c as Record<string, unknown>).questionIds as unknown[]).length > 0)) {
      // Fall through to full category validation below so empty questionIds per category still decode cleanly.
    }
  }
  const hasDemo = questions.some(q => Boolean(q && typeof q === 'object' && (q as Record<string, unknown>).isDemo === true));
  const validator = hasDemo ? isDemoQuizQuestion : isScoredQuizQuestion;
  if (!questions.every(validator)) throw new Error('Catálogo inválido');

  const ids = new Set(questions.map(q => q.id));
  if (ids.size !== questions.length || new Set(questions.map(q => q.contentVersion)).size > 1) {
    throw new Error('Perguntas inválidas');
  }

  const categoryIds = new Set<string>();
  const assigned = new Set<string>();
  const decoded: QuizCategory[] = categories.map((input: unknown) => {
    if (!input || typeof input !== 'object') throw new Error('Categoria inválida');
    const c = input as Record<string, unknown>;
    if (typeof c.id !== 'string' || !/^[a-z0-9-]+$/.test(c.id) || categoryIds.has(c.id)
      || typeof c.label !== 'string' || !c.label.trim() || typeof c.emoji !== 'string' || !c.emoji.trim()
      || !Array.isArray(c.gradientColors) || c.gradientColors.length < 2 || !c.gradientColors.every(v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v))
      || !Array.isArray(c.questionIds) || new Set(c.questionIds).size !== c.questionIds.length
      || !c.questionIds.every(id => typeof id === 'string' && ids.has(id) && !assigned.has(id))) {
      throw new Error('Categoria inválida');
    }
    categoryIds.add(c.id);
    c.questionIds.forEach(id => assigned.add(id));
    return {
      id: c.id,
      label: c.label,
      emoji: c.emoji,
      gradientColors: [...c.gradientColors],
      questionIds: [...c.questionIds],
    };
  });

  if (assigned.size !== ids.size) throw new Error('Perguntas sem categoria');
  return {
    isDemo: hasDemo,
    categories: decoded,
    questions: questions.map(q => ({ ...q, options: [...q.options] })) as QuizQuestion[],
  };
}

export function createLiteracyQuizRepository(
  categories: unknown = literacyQuizCategories,
  questions: unknown = literacyQuizQuestions,
): QuizRepository {
  return {
    async categories() {
      const data = decodeQuizCatalogue(categories, questions);
      if (data.isDemo) throw new Error('Catálogo pontuado não aceita questões de demonstração');
      return data.categories;
    },
    async questions(categoryId) {
      const data = decodeQuizCatalogue(categories, questions);
      if (data.isDemo) throw new Error('Catálogo pontuado não aceita questões de demonstração');
      if (!categoryId) return data.questions;
      const category = data.categories.find(c => c.id === categoryId);
      return category ? category.questionIds.map(id => data.questions.find(q => q.id === id)!) : [];
    },
  };
}

export const literacyQuizRepository = createLiteracyQuizRepository();
