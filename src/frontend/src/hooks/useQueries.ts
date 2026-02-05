import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Principal } from '@icp-sdk/core/principal';
import type { UserProfile, PageMetadata, KeyPoint, QuizResult, ExternalBlob } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Page Queries
export function useGetUserPages(author: Principal | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[bigint, PageMetadata]>>({
    queryKey: ['userPages', author?.toString()],
    queryFn: async () => {
      if (!actor || !author) return [];
      return actor.getUserPages(author);
    },
    enabled: !!actor && !actorFetching && !!author,
  });
}

export function useUploadPage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, subject, image }: { title: string; subject: string; image: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadPageMetadata(title, subject, image);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPages'] });
    },
  });
}

// Text Extraction Queries
export function useAddTextExtraction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pageId,
      title,
      extractedText,
      keyPassages,
    }: {
      pageId: bigint;
      title: string;
      extractedText: string;
      keyPassages: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addTextExtraction(pageId, title, extractedText, keyPassages);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['textExtractions'] });
    },
  });
}

// Key Points Queries
export function useGetUserKeyPoints(author: Principal | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[bigint, KeyPoint]>>({
    queryKey: ['userKeyPoints', author?.toString()],
    queryFn: async () => {
      if (!actor || !author) return [];
      return actor.getUserKeyPoints(author);
    },
    enabled: !!actor && !actorFetching && !!author,
  });
}

export function useAddKeyPoint() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ textId, text, explanation }: { textId: bigint; text: string; explanation: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addKeyPoint(textId, text, explanation);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userKeyPoints'] });
    },
  });
}

// Quiz Queries
export function useGetUserQuizzes(author: Principal | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[bigint, QuizResult]>>({
    queryKey: ['userQuizzes', author?.toString()],
    queryFn: async () => {
      if (!actor || !author) return [];
      return actor.getUserQuizzes(author);
    },
    enabled: !!actor && !actorFetching && !!author,
  });
}

export function useSaveQuizResult() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      score,
      totalQuestions,
      correctAnswers,
    }: {
      score: bigint;
      totalQuestions: bigint;
      correctAnswers: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveQuizResult(score, totalQuestions, correctAnswers);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userQuizzes'] });
      queryClient.invalidateQueries({ queryKey: ['userPoints'] });
    },
  });
}

// Points Queries
export function useGetUserPoints(user: Principal | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['userPoints', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return BigInt(0);
      return actor.getUserPoints(user);
    },
    enabled: !!actor && !actorFetching && !!user,
  });
}
