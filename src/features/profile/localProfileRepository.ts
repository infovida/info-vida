import type { RealNewsCategory } from '../../domain/news';
import { localDate } from '../../domain/reminders';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  PROFILE_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  decodeProfileState,
  decodeProgressDocument,
  encodeProfileState,
  encodeProgressDocument,
  isQuizAttempt,
  isArticleReadRecord,
  validateProfileName,
  isValidAvatarId,
  type ProfileAvatarId,
  type ProfileSessionMode,
  type ProfileState,
  type ProgressDocument,
} from '../../domain/profile';
import type { KeyValueStorage } from '../reminders/localReminderRepository';
import type { ProgressRepository, QuizAttempt } from '../../services/contracts';

export class ProfileDataCorruptedError extends Error {
  constructor(message = 'Os dados salvos do perfil estão em formato inválido e foram preservados sem alteração.') {
    super(message);
    this.name = 'ProfileDataCorruptedError';
  }
}

export class ProfileStorageError extends Error {
  constructor(message = 'Não foi possível acessar o armazenamento local neste aparelho.') {
    super(message);
    this.name = 'ProfileStorageError';
  }
}

export interface LocalProfileRepository {
  load(): Promise<ProfileState>;
  saveIdentity(input: { name: string; avatarId: ProfileAvatarId }, nowIso?: string): Promise<ProfileState>;
  setSessionMode(mode: ProfileSessionMode): Promise<ProfileState>;
}

export interface LocalProgressRepository extends ProgressRepository {
  load(): Promise<ProgressDocument>;
  getById(attemptId: string): Promise<QuizAttempt | null>;
  clearAttempts(): Promise<void>;
}

function createSerialQueue() {
  let queue: Promise<unknown> = Promise.resolve();
  return <T>(operation: () => Promise<T>): Promise<T> => {
    const next = queue.then(operation, operation);
    queue = next.then(() => undefined, () => undefined);
    return next;
  };
}

async function readProfileValidated(storage: KeyValueStorage, key: string): Promise<ProfileState> {
  let raw: string | null;
  try {
    raw = await storage.getItem(key);
  } catch {
    throw new ProfileStorageError();
  }
  try {
    return decodeProfileState(raw);
  } catch {
    throw new ProfileDataCorruptedError();
  }
}

export function createLocalProfileRepository(
  storage: KeyValueStorage = AsyncStorage,
  storageKey = PROFILE_STORAGE_KEY,
): LocalProfileRepository {
  const enqueue = createSerialQueue();

  return {
    load: () => enqueue(() => readProfileValidated(storage, storageKey)),

    saveIdentity: (input, nowIso = new Date().toISOString()) => enqueue(async () => {
      const checkedName = validateProfileName(input.name);
      if (!checkedName.valid) {
        throw new Error(checkedName.error);
      }
      if (!isValidAvatarId(input.avatarId)) {
        throw new Error('Escolha um avatar válido.');
      }
      const current = await readProfileValidated(storage, storageKey);
      const nextState: ProfileState = {
        sessionMode: 'local',
        profile: {
          name: checkedName.normalized,
          avatarId: input.avatarId,
          createdAt: current.profile?.createdAt ?? nowIso,
          updatedAt: nowIso,
        },
      };
      const encoded = encodeProfileState(nextState);
      try {
        await storage.setItem(storageKey, encoded);
      } catch {
        throw new ProfileStorageError('Não foi possível salvar o perfil neste aparelho.');
      }
      return nextState;
    }),

    setSessionMode: (mode: ProfileSessionMode) => enqueue(async () => {
      const current = await readProfileValidated(storage, storageKey);
      if (mode === 'local' && !current.profile) {
        throw new Error('Crie um perfil local antes de entrar.');
      }
      if (current.sessionMode === mode) return current;
      const nextState: ProfileState = {
        sessionMode: mode,
        profile: current.profile,
      };
      const encoded = encodeProfileState(nextState);
      try {
        await storage.setItem(storageKey, encoded);
      } catch {
        throw new ProfileStorageError('Não foi possível atualizar o modo de acesso neste aparelho.');
      }
      return nextState;
    }),
  };
}

async function readProgressValidated(storage: KeyValueStorage, key: string) {
  let raw: string | null;
  try {
    raw = await storage.getItem(key);
  } catch {
    throw new ProfileStorageError();
  }
  try {
    return decodeProgressDocument(raw);
  } catch {
    throw new ProfileDataCorruptedError('O histórico salvo de quizzes está em formato inválido e foi preservado sem alteração.');
  }
}

export function createLocalProgressRepository(
  storage: KeyValueStorage = AsyncStorage,
  storageKey = PROGRESS_STORAGE_KEY,
): LocalProgressRepository {
  const enqueue = createSerialQueue();

  return {
    load: () => enqueue(() => readProgressValidated(storage, storageKey)),

    attempts: () => enqueue(async () => {
      const doc = await readProgressValidated(storage, storageKey);
      return doc.attempts;
    }),

    getById: (attemptId: string) => enqueue(async () => {
      if (!attemptId.trim()) return null;
      const doc = await readProgressValidated(storage, storageKey);
      return doc.attempts.find(item => item.id === attemptId) ?? null;
    }),

    complete: (attempt: QuizAttempt) => enqueue(async () => {
      if (!isQuizAttempt(attempt)) {
        throw new Error('Tentativa de quiz inválida ou de demonstração não pode ser salva.');
      }
      const doc = await readProgressValidated(storage, storageKey);
      if (doc.attempts.some(existing => existing.id === attempt.id)) {
        return;
      }
      const updated = {
        ...doc,
        attempts: [...doc.attempts, {
          ...attempt,
          questionIds: [...attempt.questionIds],
          answers: { ...attempt.answers },
        }],
        readArticleIds: doc.readArticleIds,
      };
      const payload = encodeProgressDocument(updated);
      try {
        await storage.setItem(storageKey, payload);
      } catch {
        throw new ProfileStorageError('Não foi possível salvar a pontuação do quiz neste aparelho.');
      }
    }),

    markArticleRead: (articleId: string, categoryId?: RealNewsCategory) => enqueue(async () => {
      const trimmed = articleId.trim();
      if (!trimmed || trimmed.startsWith('demo-')) {
        throw new Error('Artigo inválido para registro de leitura.');
      }
      const doc = await readProgressValidated(storage, storageKey);
      if (doc.readArticleIds.includes(trimmed)) return;
      const now = new Date();
      const record = categoryId === undefined ? undefined : {
        articleId: trimmed, categoryId, readAt: now.toISOString(), readLocalDate: localDate(now),
      };
      if (record && !isArticleReadRecord(record)) throw new Error('Metadados de leitura inválidos.');
      const payload = encodeProgressDocument({
        ...doc,
        readArticleIds: [...doc.readArticleIds, trimmed],
        ...(record ? { articleReads: [...(doc.articleReads ?? []), record] } : {}),
      });
      try {
        await storage.setItem(storageKey, payload);
      } catch {
        throw new ProfileStorageError('Não foi possível registrar a leitura neste aparelho.');
      }
    }),

    clearAttempts: () => enqueue(async () => {
      const doc = await readProgressValidated(storage, storageKey);
      const payload = encodeProgressDocument({
        ...doc,
        attempts: [],
        readArticleIds: doc.readArticleIds,
      });
      try {
        await storage.setItem(storageKey, payload);
      } catch {
        throw new ProfileStorageError('Não foi possível limpar o histórico de quizzes neste aparelho.');
      }
    }),
  };
}

export const defaultProfileRepository = createLocalProfileRepository();
export const defaultProgressRepository = createLocalProgressRepository();
