"use client";

import { useEffect, useRef, type ReactNode } from "react";

const COPY_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
const CHECK_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

/**
 * Progressive enhancement for rendered article HTML (both local MDX and
 * sanitised DEV Community HTML): adds a copy button to every code block and
 * makes outbound links open safely in a new tab.
 */
export function ArticleEnhancer({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cleanups: (() => void)[] = [];

    root.querySelectorAll("a[href]").forEach((anchor) => {
      const href = anchor.getAttribute("href") ?? "";
      if (/^https?:\/\//i.test(href)) {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer nofollow");
      }
    });

    root.querySelectorAll("pre").forEach((pre) => {
      const container =
        (pre.closest(".code-window, [data-rehype-pretty-code-figure]") as HTMLElement | null) ??
        pre;
      const bar = container.querySelector<HTMLElement>(":scope > .code-window-bar");
      const target = bar ?? container;
      if (target.querySelector(":scope > .code-copy-btn")) return;

      if (!bar) container.classList.add("relative");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy-btn";
      button.setAttribute("aria-label", "Copy code");
      button.innerHTML = `${COPY_ICON}<span>Copy</span>`;

      let timer: number | undefined;
      const onClick = async () => {
        const code = pre.querySelector("code");
        const text = code?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(text);
          button.innerHTML = `${CHECK_ICON}<span>Copied</span>`;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            button.innerHTML = `${COPY_ICON}<span>Copy</span>`;
          }, 1800);
        } catch {
          button.innerHTML = `<span>Press ⌘C</span>`;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            button.innerHTML = `${COPY_ICON}<span>Copy</span>`;
          }, 1800);
        }
      };

      button.addEventListener("click", onClick);
      target.appendChild(button);
      cleanups.push(() => {
        button.removeEventListener("click", onClick);
        window.clearTimeout(timer);
        button.remove();
      });
    });

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  return (
    <div ref={rootRef} className="prose-custom">
      {children}
    </div>
  );
}
