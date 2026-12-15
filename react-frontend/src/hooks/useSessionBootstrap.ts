import { useEffect, useState } from "react";
import { authApi, getAuthGeneration } from "../api";
import { useAuthStore } from "../stores/authStore";
import type { AuthUser } from "../types";

// Module-level promise ensures GET /api/auth/me executes at most once per page load,
// even when React <StrictMode> double-invokes mount effects in development.
let bootstrapPromise: Promise<AuthUser | null> | null = null;

function isSameUser(a: AuthUser | null, b: AuthUser): boolean {
  return (
    a !== null &&
    a.id === b.id &&
    a.username === b.username &&
    a.email === b.email &&
    a.role === b.role
  );
}

function verifyCurrentUserOnce(): Promise<AuthUser | null> {
  if (!bootstrapPromise) {
    // Capture the auth generation before calling /api/auth/me so a concurrent
    // logout or account switch won't be overwritten by an older /me response.
    const startGeneration = getAuthGeneration();

    bootstrapPromise = authApi
      .me()
      .then(({ user }) => {
        if (getAuthGeneration() !== startGeneration) {
          return null;
        }
        const currentUser = useAuthStore.getState().user;
        // Skip writing identical user data to avoid an unnecessary store/localStorage update.
        if (!isSameUser(currentUser, user)) {
          useAuthStore.getState().setUser(user);
        }
        return user;
      })
      .catch(() => {
        // 401/refresh failures are already handled by api.ts (clearing the store).
        // Returning null keeps unauthenticated or offline startups non-fatal.
        return null;
      });
  }
  return bootstrapPromise;
}

/**
 * Checks the active server session via GET /api/auth/me on application startup.
 * - If a user is already cached in localStorage, returns false immediately so the
 *   UI renders without blocking while /api/auth/me verifies & syncs in the background.
 * - If no user is cached yet, returns true until /api/auth/me resolves so a valid
 *   httpOnly cookie session can hydrate before route guards redirect to /login.
 */
export function useSessionBootstrap(): boolean {
  const [isBootstrapping, setIsBootstrapping] = useState(
    () => useAuthStore.getState().user === null,
  );

  useEffect(() => {
    let isMounted = true;

    void verifyCurrentUserOnce().finally(() => {
      if (isMounted) {
        setIsBootstrapping(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return isBootstrapping;
}

