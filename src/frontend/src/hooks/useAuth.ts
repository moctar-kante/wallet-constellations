import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useCallback, useMemo } from "react";
import { createActor } from "../backend";
import type { backendInterface } from "../backend.d";

export interface UseAuthResult {
  isLoggedIn: boolean;
  principal: string | null;
  actor: backendInterface | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

export function useAuth(): UseAuthResult {
  const {
    identity,
    login: iiLogin,
    clear,
    isInitializing,
    isLoggingIn,
  } = useInternetIdentity();
  const { actor: platformActor, isFetching } = useActor(createActor);

  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();

  const principal = useMemo(
    () => (isLoggedIn && identity ? identity.getPrincipal().toText() : null),
    [isLoggedIn, identity],
  );

  const login = useCallback(async () => {
    iiLogin();
  }, [iiLogin]);

  const logout = useCallback(async () => {
    clear();
  }, [clear]);

  // The platform actor is anonymous until an identity exists; only expose it
  // once it has been recreated for the signed-in identity.
  const actor = isLoggedIn && !isFetching ? platformActor : null;

  const isLoading = isInitializing || isLoggingIn || (isLoggedIn && !actor);

  return { isLoggedIn, principal, actor, login, logout, isLoading };
}
