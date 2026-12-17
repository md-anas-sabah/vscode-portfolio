"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePreferences } from "@/components/layout/preferences-provider";
import { useMounted } from "@/hooks/use-mounted";

/**
 * Mittu — an original pixel-art parakeet drawn from a hand-authored pixel
 * grid (no third-party sprite assets). It keeps to the bottom-right lane of
 * the viewport so it never covers navigation, headings or form controls.
 */
const SPRITE_ROWS = [
  "....................",
  "......GGGGGG........",
  ".....GGGGGGGG.......",
  "....GGGGGGGGGG......",
  "....GGWWGGGGGGG.....",
  "....GGWKGGGGGGGG....",
  "....GGGGGGGGGGGG....",
  "...YYGGGGGGGGGG.....",
  "..YYYYGGGGGGGG......",
  "...YYYGGGGGGGG......",
  ".....GGGGGGGGGG.....",
  "....GGLLLGGGGGGG....",
  "...GGLLLLLGGGGGG....",
  "...GLLLLLLLGGGGG....",
  "...GLLLLLLGGGGGG....",
  "....GLLLGGGGGGG.....",
  ".....GGGGGGGGG......",
  "......GGGGGGG.......",
  "........TTT.........",
  ".......TTTT.........",
  "......TTTT..........",
  ".....TTT............",
] as const;

const COLORS: Record<string, string> = {
  G: "#3fae5a",
  L: "#9bdd72",
  W: "#f4f7f2",
  K: "#101416",
  Y: "#f0a93a",
  T: "#2b9a92",
};

const CELL = 2;
const PIXELS: { x: number; y: number; c: string; wing: boolean }[] = [];
SPRITE_ROWS.forEach((row, y) => {
  [...row].forEach((ch, x) => {
    const color = COLORS[ch];
    if (color) {
      PIXELS.push({ x: x * CELL, y: y * CELL, c: color, wing: ch === "L" });
    }
  });
});

const PHRASES = ["Squawk!", "Hi there!", "Mittu says hello.", "Chirp!", "Ship it!"];

export function MittuPet() {
  const { pet, haptic, playSound } = usePreferences();
  const reduceMotion = useReducedMotion();

  const mounted = useMounted();
  const [target, setTarget] = useState({ x: 0, y: 0 });
  const [facing, setFacing] = useState(1);
  const [flying, setFlying] = useState(false);
  const [hop, setHop] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach(clearTimeout);
      activeTimers.length = 0;
    };
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  }, []);

  // Occasional wander within a safe bottom-right lane.
  useEffect(() => {
    if (!mounted || !pet || reduceMotion) return;

    let cancelled = false;

    const schedule = () => {
      if (cancelled) return;
      const wait = 16000 + Math.random() * 16000;
      const t = setTimeout(() => {
        if (cancelled) return;
        const maxX = Math.min(280, Math.max(120, window.innerWidth * 0.24));
        const willFly = Math.random() > 0.5;
        setFlying(willFly);
        setFacing(1);
        setTarget({
          x: -Math.round(40 + Math.random() * maxX),
          y: -Math.round(Math.random() * (willFly ? 34 : 6)),
        });

        const returnTimer = setTimeout(() => {
          if (cancelled) return;
          setFacing(-1);
          setFlying(false);
          setTarget({ x: 0, y: 0 });
          schedule();
        }, 7000);
        timers.current.push(returnTimer);
      }, wait);
      timers.current.push(t);
    };

    schedule();

    return () => {
      cancelled = true;
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [mounted, pet, reduceMotion]);

  const say = () => {
    const phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)] ?? "Squawk!";
    setBubble(phrase);
    setHop(true);
    playSound("toggle");
    haptic(10);
    later(() => setHop(false), 220);
    later(() => setBubble(null), 2200);
  };

  if (!mounted || !pet) return null;

  return (
    <div className="pointer-events-none fixed bottom-2 right-16 z-30 hidden md:block">
      <AnimatePresence>
        {bubble && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            role="status"
            className="absolute bottom-full right-0 mb-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground shadow-md"
          >
            {bubble}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={say}
        aria-label="Mittu the parrot — click to say hi"
        className="pointer-events-auto block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        animate={{
          x: target.x,
          y: target.y + (hop ? -9 : 0),
          scaleX: facing,
        }}
        transition={{
          x: { duration: reduceMotion ? 0 : 5.2, ease: "easeInOut" },
          y: { duration: reduceMotion ? 0 : flying ? 2.6 : 0.22, ease: "easeInOut" },
          scaleX: { duration: 0.2 },
        }}
        whileTap={{ scale: 0.94 }}
      >
        <span className={reduceMotion ? "block" : flying ? "mittu-flying block" : "mittu-bob block"}>
          <svg
            viewBox={`0 0 ${20 * CELL} ${SPRITE_ROWS.length * CELL}`}
            width="40"
            height="44"
            shapeRendering="crispEdges"
            aria-hidden="true"
            className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)]"
          >
            {PIXELS.filter((p) => !p.wing).map((p, i) => (
              <rect key={i} x={p.x} y={p.y} width={CELL} height={CELL} fill={p.c} />
            ))}
            <g className={reduceMotion ? undefined : "mittu-wing"}>
              {PIXELS.filter((p) => p.wing).map((p, i) => (
                <rect key={`w-${i}`} x={p.x} y={p.y} width={CELL} height={CELL} fill={p.c} />
              ))}
            </g>
          </svg>
        </span>
      </motion.button>
    </div>
  );
}
