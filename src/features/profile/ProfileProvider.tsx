import type { RealNewsCategory } from '../../domain/news';
import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { defaultProfileState, type ArticleReadRecord, type ProfileAvatarId, type ProfileSessionMode, type ProfileState } from '../../domain/profile';
import type { QuizAttempt } from '../../services/contracts';
import {
  defaultProfileRepository,
  defaultProgressRepository,
  type LocalProfileRepository,
  type LocalProgressRepository,
} from './localProfileRepository';

export type ProfileLoadStatus = 'loading' | 'ready' | 'error';

export interface ProfileContextValue {
  readonly status: ProfileLoadStatus;
  readonly errorMessage?: string;
  readonly profileState: ProfileState;
  readonly attempts: readonly QuizAttempt[];
  readonly readArticleIds: readonly string[];
  readonly articleReads: readonly ArticleReadRecord[];
  reload: () => Promise<void>;
  saveIdentity: (input: { name: string; avatarId: ProfileAvatarId }) => Promise<ProfileState>;
  setSessionMode: (mode: ProfileSessionMode) => Promise<ProfileState>;
  recordQuizAttempt: (attempt: QuizAttempt) => Promise<void>;
  clearQuizHistory: () => Promise<void>;
  markArticleRead: (articleId: string, categoryId?: RealNewsCategory) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  children,
  profileRepository = defaultProfileRepository,
  progressRepository = defaultProgressRepository,
}: PropsWithChildren<{
  profileRepository?: LocalProfileRepository;
  progressRepository?: LocalProgressRepository;
}>) {
  const [status, setStatus] = useState<ProfileLoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>();
  const [profileState, setProfileState] = useState<ProfileState>(defaultProfileState);
  const [attempts, setAttempts] = useState<readonly QuizAttempt[]>([]);
  const [articleReads, setArticleReads] = useState<readonly ArticleReadRecord[]>([]);
  const [readArticleIds, setReadArticleIds] = useState<readonly string[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([profileRepository.load(), progressRepository.load()])
      .then(([loadedProfile, loadedProgress]) => {
        if (!active) return;
        setProfileState(loadedProfile);
        setAttempts(loadedProgress.attempts);
        setReadArticleIds(loadedProgress.readArticleIds);
        setArticleReads(loadedProgress.articleReads ?? []);
        setErrorMessage(undefined);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Não foi possível carregar seu perfil local.');
      });
    return () => {
      active = false;
    };
  }, [profileRepository, progressRepository]);

  const reload = useCallback(async () => {
    setStatus('loading');
    setErrorMessage(undefined);
    try {
      const [loadedProfile, loadedProgress] = await Promise.all([
        profileRepository.load(),
        progressRepository.load(),
      ]);
      setProfileState(loadedProfile);
      setAttempts(loadedProgress.attempts);
      setReadArticleIds(loadedProgress.readArticleIds);
      setArticleReads(loadedProgress.articleReads ?? []);
      setStatus('ready');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Não foi possível carregar seu perfil local.');
    }
  }, [profileRepository, progressRepository]);

  const saveIdentity = useCallback(async (input: { name: string; avatarId: ProfileAvatarId }) => {
    const updated = await profileRepository.saveIdentity(input);
    setProfileState(updated);
    return updated;
  }, [profileRepository]);

  const setSessionMode = useCallback(async (mode: ProfileSessionMode) => {
    const updated = await profileRepository.setSessionMode(mode);
    setProfileState(updated);
    return updated;
  }, [profileRepository]);

  const recordQuizAttempt = useCallback(async (attempt: QuizAttempt) => {
    await progressRepository.complete(attempt);
    const updated = await progressRepository.load();
    setAttempts(updated.attempts);
    setReadArticleIds(updated.readArticleIds);
    setArticleReads(updated.articleReads ?? []);
    setStatus(current => (current === 'loading' ? 'ready' : current));
  }, [progressRepository]);

  const markArticleRead = useCallback(async (articleId: string, categoryId?: RealNewsCategory) => {
    await progressRepository.markArticleRead(articleId, categoryId);
    const updated = await progressRepository.load();
    setAttempts(updated.attempts);
    setReadArticleIds(updated.readArticleIds);
    setArticleReads(updated.articleReads ?? []);
  }, [progressRepository]);

  const clearQuizHistory = useCallback(async () => {
    await progressRepository.clearAttempts();
    const updated = await progressRepository.load();
    setAttempts(updated.attempts);
    setReadArticleIds(updated.readArticleIds);
    setArticleReads(updated.articleReads ?? []);
  }, [progressRepository]);

  return (
    <ProfileContext.Provider
      value={{
        status,
        errorMessage,
        profileState,
        attempts,
        readArticleIds,
        articleReads,
        reload,
        saveIdentity,
        setSessionMode,
        recordQuizAttempt,
        clearQuizHistory,
        markArticleRead,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('ProfileProvider ausente');
  }
  return context;
}

export function useOptionalProfile(): ProfileContextValue | null {
  return useContext(ProfileContext);
}
