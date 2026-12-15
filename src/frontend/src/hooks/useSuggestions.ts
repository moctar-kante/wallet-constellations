import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Comment, SuggestionView, backendInterface } from "../backend.d";

export type { Comment, SuggestionView };

export const MAX_SUGGESTION_LENGTH = 1000;

const SUGGESTIONS_KEY = ["suggestions"] as const;

/** Strip replica/agent boilerplate so toasts show a readable reason. */
export function describeError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const reject = raw.match(/Reject text: (.+?)(?:\n|$)/);
  if (reject) return reject[1].trim();
  const trap = raw.match(/trapped explicitly: (.+?)(?:\n|$)/);
  if (trap) return trap[1].trim();
  return raw.split("\n")[0].slice(0, 160) || "Something went wrong.";
}

export function validateText(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) return "Please write something before sending.";
  if (text.length > MAX_SUGGESTION_LENGTH) {
    return `Too long: ${text.length} of ${MAX_SUGGESTION_LENGTH} characters.`;
  }
  return null;
}

export function timestampToDate(timestamp: bigint): Date | null {
  const date = new Date(Number(timestamp / 1_000_000n));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function useSuggestions(
  enabled: boolean,
  authActor: backendInterface | null,
) {
  const queryClient = useQueryClient();

  // Public reads use the platform actor, which carries the deployed canister id and host.
  const { actor: readActor } = useActor(createActor);

  const query = useQuery<SuggestionView[]>({
    queryKey: SUGGESTIONS_KEY,
    queryFn: async () => {
      if (!readActor) throw new Error("Backend is not ready.");
      return readActor.listSuggestions();
    },
    enabled: enabled && !!readActor,
    staleTime: 15_000,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: SUGGESTIONS_KEY });
  };

  const requireActor = (): backendInterface => {
    if (!authActor) {
      throw new Error(
        "Not connected yet. Make sure you are signed in, then try again in a moment.",
      );
    }
    return authActor;
  };

  const postMutation = useMutation({
    mutationFn: async (text: string) => requireActor().postSuggestion(text),
    onSuccess: () => {
      refresh();
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (input: { suggestionId: bigint; text: string }) =>
      requireActor().addComment(input.suggestionId, input.text),
    onSuccess: () => {
      refresh();
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (suggestionId: bigint) =>
      requireActor().removeSuggestion(suggestionId),
    onSuccess: () => {
      refresh();
    },
  });

  return {
    suggestions: query.data ?? [],
    isLoading: query.isLoading || (enabled && !readActor),
    isError: query.isError,
    isRefetching: query.isRefetching,
    refetch: () => {
      void query.refetch();
    },
    postSuggestion: postMutation,
    addComment: commentMutation,
    removeSuggestion: removeMutation,
  };
}
