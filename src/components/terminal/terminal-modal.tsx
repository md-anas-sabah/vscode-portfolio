"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Copy, X } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useUI } from "@/components/layout/ui-provider";
import { useThemeTransition } from "@/hooks/use-theme-transition";
import {
  absolutePath,
  buildWelcome,
  completeInput,
  executeCommand,
  promptPath,
  type TerminalLine,
} from "@/lib/terminal/engine";

interface HistoryLine extends TerminalLine {
  id: number;
}

const TONE_CLASS: Record<TerminalLine["tone"], string> = {
  output: "text-[#d7dde2]",
  muted: "text-[#7f8b95]",
  accent: "text-[#5ad7cd]",
  success: "text-[#7ee2a8]",
  error: "text-[#ff8f8f]",
};

let lineId = 0;
const nextId = () => ++lineId;

export function TerminalModal() {
  const { terminalOpen, setTerminalOpen } = useUI();
  const router = useRouter();
  const setThemeAnimated = useThemeTransition();

  const [cwd, setCwd] = useState<string[]>([]);
  const [lines, setLines] = useState<HistoryLine[]>(() =>
    buildWelcome().map((line) => ({ ...line, id: nextId() })),
  );
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setTerminalOpen(false), [setTerminalOpen]);

  useEffect(() => {
    if (!terminalOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [terminalOpen]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, input, terminalOpen]);

  const pushLines = (newLines: TerminalLine[]) => {
    if (newLines.length === 0) return;
    setLines((prev) => [...prev, ...newLines.map((l) => ({ ...l, id: nextId() }))]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    pushLines([{ tone: "muted", text: `${"visitor@anas"}${promptPath(cwd)}$ ${raw}` }]);

    if (!trimmed) return;

    setHistory((prev) =>
      prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed].slice(-100),
    );
    setHistoryIndex(-1);
    setDraft("");

    const result = executeCommand(trimmed, cwd);

    if (result.clear) {
      setLines([]);
      return;
    }

    pushLines(result.output);

    if (result.cwd) setCwd(result.cwd);

    if (result.theme) {
      setThemeAnimated(result.theme);
    }

    if (result.external) {
      window.open(result.external, "_blank", "noopener,noreferrer");
    }

    if (result.navigate) {
      const target = result.navigate;
      const timer = setTimeout(() => {
        close();
        if (target.startsWith("/#")) {
          const id = target.slice(2);
          if (window.location.pathname === "/") {
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
          } else {
            router.push(target);
          }
        } else {
          router.push(target);
        }
      }, 250);
      return () => clearTimeout(timer);
    }

    if (result.exit) {
      setTimeout(() => close(), 180);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const value = input;
      setInput("");
      runCommand(value);
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const completion = completeInput(input, cwd);
      if (completion.options.length > 0) {
        pushLines([
          { tone: "muted", text: completion.options.join("   ") },
        ]);
      }
      if (completion.value !== input) setInput(completion.value);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      if (historyIndex === -1) {
        setDraft(input);
        const nextIndex = history.length - 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex] ?? "");
      } else if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex] ?? "");
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex < history.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex] ?? "");
      } else {
        setHistoryIndex(-1);
        setInput(draft);
      }
      return;
    }

    if (event.key.toLowerCase() === "l" && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
      return;
    }

    if (event.key === "c" && event.ctrlKey && !input) {
      event.preventDefault();
      setInput("");
    }
  };

  const copyOutput = async () => {
    const text = lines.map((l) => l.text).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Terminal output copied");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not access the clipboard");
    }
  };

  return (
    <Dialog open={terminalOpen} onOpenChange={setTerminalOpen}>
      <DialogContent
        hideClose
        aria-describedby={undefined}
        className="max-w-2xl gap-0 border-0 bg-transparent p-0 shadow-none sm:max-w-2xl"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <VisuallyHidden asChild>
          <DialogTitle>Portfolio terminal</DialogTitle>
        </VisuallyHidden>
        <VisuallyHidden asChild>
          <DialogDescription>
            Interactive Linux-style terminal for exploring Anas&apos;s portfolio. Type help for commands.
          </DialogDescription>
        </VisuallyHidden>

        <div className="terminal-window">
          {/* Title bar */}
          <div className="flex items-center gap-2 border-b border-[#232a31] bg-[#11161a] px-3.5 py-2.5">
            <div className="flex items-center gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="ml-2 truncate font-mono text-[11.5px] text-[#8b97a1]">
              visitor@anas — zsh — {absolutePath(cwd)}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={copyOutput}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] text-[#9aa6af] transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Copy terminal output"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={close}
                className="rounded-md p-1 text-[#9aa6af] transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close terminal"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Output */}
          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            tabIndex={0}
            className="h-[min(56vh,400px)] overflow-y-auto px-3.5 py-3 font-mono text-[12.5px] leading-[1.65] outline-none sm:px-4 sm:text-[13px]"
          >
            {lines.map((line) => (
              <div key={line.id} className={`whitespace-pre-wrap break-words ${TONE_CLASS[line.tone]}`}>
                {line.text || "\u00A0"}
              </div>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const value = input;
              setInput("");
              runCommand(value);
            }}
            className="flex items-center gap-0 border-t border-[#1c2329] bg-[#0a0d10] px-3.5 py-3 font-mono text-base sm:px-4 sm:text-[13px]"
            autoComplete="off"
          >
            <label htmlFor="terminal-input" className="flex shrink-0 items-center whitespace-nowrap">
              <span className="text-[#7ee2a8]">visitor@anas</span>
              <span className="text-[#6b7780]">:</span>
              <span className="text-[#6ab7ff]">{promptPath(cwd)}</span>
              <span className="ml-0.5 text-[#d7dde2]">$&nbsp;</span>
            </label>
            <input
              ref={inputRef}
              id="terminal-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              className="min-w-0 flex-1 bg-transparent text-[#eef2f5] caret-[#5ad7cd] outline-none placeholder:text-[#4d5860]"
              placeholder="type a command…"
              aria-label="Terminal command input"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="send"
            />
          </form>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#1c2329] bg-[#0d1115] px-3.5 py-2 font-mono text-[10.5px] text-[#6b7780] sm:px-4">
            <span>Tab complete · ↑↓ history · Ctrl+L clear · Esc close</span>
            <span className="hidden sm:inline">try: help · whoami · open projects · theme dark</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
