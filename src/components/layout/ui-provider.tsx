"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

interface UIContextValue {
  commandOpen: boolean;
  terminalOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  setTerminalOpen: (open: boolean) => void;
  toggleCommand: () => void;
  toggleTerminal: () => void;
}

const UIContext = createContext<UIContextValue | null>(null);

const GO_ROUTES: Record<string, string> = {
  h: "/",
  a: "/about",
  w: "/work",
  p: "/projects",
  b: "/blog",
  g: "/guestbook",
  r: "/resume",
  k: "/books",
  f: "/favourites",
};

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const router = useRouter();

  const toggleCommand = useCallback(() => setCommandOpen((v) => !v), []);
  const toggleTerminal = useCallback(() => setTerminalOpen((v) => !v), []);

  useEffect(() => {
    let pendingGo = false;
    let goTimer: ReturnType<typeof setTimeout> | null = null;

    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      // Command palette — Cmd/Ctrl + K
      if (mod && !event.shiftKey && !event.altKey && key === "k") {
        event.preventDefault();
        setCommandOpen((v) => !v);
        return;
      }

      // Terminal — Alt + T (Option + T on macOS) or Cmd/Ctrl + `
      if (
        (event.altKey && !mod && key === "t") ||
        (mod && !event.shiftKey && event.key === "`")
      ) {
        if (isTypingTarget(event.target)) return;
        event.preventDefault();
        setTerminalOpen((v) => !v);
        return;
      }

      if (mod || event.altKey || isTypingTarget(event.target)) return;
      if (event.key === "Escape") {
        pendingGo = false;
        return;
      }

      // "g" then a route key: g h → home, g p → projects, etc.
      if (pendingGo && key in GO_ROUTES) {
        event.preventDefault();
        pendingGo = false;
        if (goTimer) clearTimeout(goTimer);
        router.push(GO_ROUTES[key]!);
        return;
      }

      if (key === "g" && !event.shiftKey) {
        pendingGo = true;
        if (goTimer) clearTimeout(goTimer);
        goTimer = setTimeout(() => {
          pendingGo = false;
        }, 1200);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (goTimer) clearTimeout(goTimer);
    };
  }, [router]);

  const value = useMemo<UIContextValue>(
    () => ({
      commandOpen,
      terminalOpen,
      setCommandOpen,
      setTerminalOpen,
      toggleCommand,
      toggleTerminal,
    }),
    [commandOpen, terminalOpen, toggleCommand, toggleTerminal],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used within UIProvider");
  return context;
}

export { GO_ROUTES };
