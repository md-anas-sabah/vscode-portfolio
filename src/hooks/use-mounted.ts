"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * Returns false during SSR and the hydration render, then true on the client.
 * Using useSyncExternalStore avoids a setState-in-effect hydration pass.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * Platform detection that stays hydration-safe: the server snapshot assumes
 * Apple platforms (matching the default shortcut labels), the client snapshot
 * reads the real user agent.
 */
export function useIsMac(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent),
    () => true,
  );
}
