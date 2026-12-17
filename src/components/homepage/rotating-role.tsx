"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";

const INTERVAL_MS = 5000;

/** Cycles through `siteConfig.roles` every 5 seconds with a smooth vertical slide + blur transition. */
export function RotatingRole() {
  const roles = siteConfig.roles;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"idle" | "exit" | "enter">("idle");

  useEffect(() => {
    if (roles.length <= 1) return;

    let exitTimer: ReturnType<typeof setTimeout>;
    let enterTimer: ReturnType<typeof setTimeout>;

    const intervalId = setInterval(() => {
      setPhase("exit");
      exitTimer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % roles.length);
        setPhase("enter");
        enterTimer = setTimeout(() => {
          setPhase("idle");
        }, 30);
      }, 280);
    }, INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
      clearTimeout(exitTimer);
      clearTimeout(enterTimer);
    };
  }, [roles.length]);

  const motionClass =
    phase === "exit"
      ? "-translate-y-2 opacity-0 blur-[2px] transition-all duration-280 ease-in"
      : phase === "enter"
        ? "translate-y-2 opacity-0 blur-[2px]"
        : "translate-y-0 opacity-100 blur-0 transition-all duration-350 ease-out";

  return (
    <div className="mt-2 h-[24px] overflow-hidden sm:h-[26px]">
      <p
        aria-live="polite"
        className={`text-[15px] font-normal text-muted-foreground sm:text-[17px] ${motionClass}`}
      >
        {roles[index]}
      </p>
    </div>
  );
}
