"use client";

/**
 * Premium-status hook — the SINGLE place to wire ad suppression for paying users.
 *
 * There is no subscription/auth system yet, so this returns `false` (everyone
 * sees ads). When billing lands, change ONLY this function to read the real plan,
 * e.g.:
 *
 *   const { user } = useUser();
 *   return user?.subscription === "premium";
 *
 * Every ad component already calls this, so flipping it here removes all ads for
 * premium users app-wide — no other change needed.
 */
export function usePremium(): boolean {
  return false;
}
