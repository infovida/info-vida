import { createContext, useCallback, useContext, useReducer, useRef, useState, type PropsWithChildren } from 'react';

import type { QuizCategory, QuizQuestion } from '../../domain/quiz';
import {
  buildCompletedQuizAttempt,
  createQuizSession,
  reduceQuizSession,
  type QuizSession,
  type QuizSessionAction,
} from '../../domain/quizSession';
import { localDate } from '../../domain/reminders';
import type { QuizAttempt } from '../../services/contracts';
import { useOptionalProfile } from '../profile/ProfileProvider';

type Action =
  | { type: 'start'; session: QuizSession }
  | { type: 'discard'; id: string }
  | { type: 'replace'; session: QuizSession };

function reducer(state: Record<string, QuizSession>, action: Action) {
  if (action.type === 'start') {
    return Object.fromEntries([...Object.entries(state), [action.session.id, action.session]].slice(-20));
  }
  if (action.type === 'discard') {
    return Object.fromEntries(Object.entries(state).filter(([id]) => id !== action.id));
  }
  return state[action.session.id] ? { ...state, [action.session.id]: action.session } : state;
}

export interface AttemptPersistenceState {
  readonly attempt: QuizAttempt;
  readonly status: 'saving' | 'saved' | 'error';
  readonly errorMessage?: string;
}

const Context = createContext<{
  sessions: Record<string, QuizSession>;
  persistence: Record<string, AttemptPersistenceState>;
  start: (category: QuizCategory, questions: readonly QuizQuestion[], mode: 'category' | 'random') => string;
  update: (id: string, action: QuizSessionAction) => void;
  discard: (id: string) => void;
  retrySaveAttempt: (id: string) => Promise<void>;
} | null>(null);

export function QuizSessionProvider({ children }: PropsWithChildren) {
  const profile = useOptionalProfile();
  const [sessions, dispatch] = useReducer(reducer, {});
  const [persistence, setPersistence] = useState<Record<string, AttemptPersistenceState>>({});
  const sessionsRef = useRef<Record<string, QuizSession>>({});
  sessionsRef.current = sessions;
  const counter = useRef(0);
  const savingIds = useRef(new Set<string>());

  const persistAttempt = useCallback(async (attempt: QuizAttempt) => {
    if (!profile || savingIds.current.has(attempt.id)) return;
    savingIds.current.add(attempt.id);
    setPersistence(prev => ({ ...prev, [attempt.id]: { attempt, status: 'saving' } }));
    try {
      await profile.recordQuizAttempt(attempt);
      setPersistence(prev => ({ ...prev, [attempt.id]: { attempt, status: 'saved' } }));
    } catch (err) {
      setPersistence(prev => ({
        ...prev,
        [attempt.id]: {
          attempt,
          status: 'error',
          errorMessage: err instanceof Error ? err.message : 'Não foi possível salvar esta pontuação.',
        },
      }));
    } finally {
      savingIds.current.delete(attempt.id);
    }
  }, [profile]);

  const start = useCallback((category: QuizCategory, questions: readonly QuizQuestion[], mode: 'category' | 'random') => {
    const isDemo = questions[0]?.isDemo === true;
    const prefix = isDemo ? 'demo' : 'quiz';
    const id = `${prefix}-${Date.now().toString(36)}-${++counter.current}`;
    const session = createQuizSession(id, category, questions, mode);
    sessionsRef.current = { ...sessionsRef.current, [id]: session };
    dispatch({ type: 'start', session });
    return id;
  }, []);

  const update = useCallback((id: string, action: QuizSessionAction) => {
    const current = sessionsRef.current[id];
    if (!current) return;
    const next = reduceQuizSession(current, action);
    if (next === current) return;
    sessionsRef.current = { ...sessionsRef.current, [id]: next };
    dispatch({ type: 'replace', session: next });
    if (current.phase === 'questions' && next.phase === 'result' && !next.isDemo) {
      const attempt = buildCompletedQuizAttempt(next, new Date().toISOString(), localDate());
      if (attempt) {
        void persistAttempt(attempt);
      }
    }
  }, [persistAttempt]);

  const discard = useCallback((id: string) => {
    const rest = { ...sessionsRef.current };
    delete rest[id];
    sessionsRef.current = rest;
    dispatch({ type: 'discard', id });
  }, []);

  const retrySaveAttempt = useCallback(async (id: string) => {
    const entry = persistence[id];
    if (entry) {
      await persistAttempt(entry.attempt);
    }
  }, [persistence, persistAttempt]);

  return (
    <Context.Provider value={{ sessions, persistence, start, update, discard, retrySaveAttempt }}>
      {children}
    </Context.Provider>
  );
}

export function useQuizSessions() {
  const value = useContext(Context);
  if (!value) throw new Error('QuizSessionProvider ausente');
  return value;
}
