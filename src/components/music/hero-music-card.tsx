"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, SkipForward } from "lucide-react";
import { playlist } from "@/data/playlist";
import { cn } from "@/lib/utils";

/** Small bouncing bars shown next to "Favorite" while a track is playing. */
function Equalizer() {
  return (
    <span className="inline-flex h-2.5 items-end gap-[2px]" aria-hidden="true">
      {[0, 0.18, 0.36].map((delay, i) => (
        <span
          key={i}
          className="h-full w-[2px] origin-bottom rounded-full bg-[#22c55e] animate-[eq-bounce_0.9s_ease-in-out_infinite]"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}

/**
 * Compact "Favorite" record card used in the hero.
 * Mirrors the reference layout: spinning vinyl with tonearm, label/title/
 * artist on the left, green play and outlined next buttons on the right.
 * Frosted-glass surface (translucent + coloured tint + backdrop blur).
 * Never autoplays. With no configured tracks it shows an honest empty state.
 */
export function HeroMusicCard() {
  const tracks = playlist.tracks;
  const hasTracks = tracks.length > 0;

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayRef = useRef(false);

  const track = hasTracks ? (tracks[index] ?? tracks[0]!) : null;

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
    } catch {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (autoPlayRef.current) void play();
    autoPlayRef.current = false;
  }, [index, play]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !track?.audioSrc) return;
    if (playing) {
      audio.pause();
    } else {
      autoPlayRef.current = true;
      void play();
    }
  };

  const next = () => {
    if (!hasTracks) return;
    autoPlayRef.current = playing;
    setPlaying(false);
    setIndex((i) => (i + 1) % tracks.length);
  };

  return (
    <div
      className={cn(
        "relative mt-6 overflow-hidden rounded-[16px] border px-3.5 py-3 backdrop-blur-2xl backdrop-saturate-150 transition-[border-color,box-shadow] duration-500 sm:px-5 sm:py-3.5",
        "border-white/70 bg-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_36px_-20px_rgba(16,24,24,0.3)]",
        "dark:border-white/10 dark:bg-white/[0.045] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_14px_36px_-16px_rgba(0,0,0,0.75)]",
        playing &&
          "border-[#22c55e]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_36px_-18px_rgba(34,197,94,0.45)] dark:border-[#22c55e]/25",
      )}
    >
      {/* Colour wash behind the frosted surface so the glass tint is visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -top-12 size-36 rounded-full bg-[#22c55e]/25 blur-2xl dark:bg-[#22c55e]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 -right-6 size-36 rounded-full bg-[#f472b6]/25 blur-2xl dark:bg-[#ef4444]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/55 via-white/10 to-white/35 dark:from-white/[0.05] dark:via-transparent dark:to-white/[0.02]"
      />

      {hasTracks && track && (
        <audio
          key={track.id}
          ref={audioRef}
          src={track.audioSrc}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            autoPlayRef.current = true;
            setPlaying(false);
            setIndex((i) => (i + 1) % tracks.length);
          }}
        />
      )}

      <div className="relative flex items-center gap-3 sm:gap-4">
        {/* Vinyl + tonearm */}
        <div className="relative size-[64px] shrink-0 sm:size-[74px]" aria-hidden="true">
          <div
            className={cn(
              "vinyl-disc-replica absolute inset-0 rounded-full",
              playing && "animate-vinyl",
            )}
            style={{ animationPlayState: playing ? "running" : "paused" }}
          >
            {/* Off-centre sheen marker so the rotation is clearly visible */}
            <span className="absolute left-1/2 top-[6%] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-white/50 shadow-[0_0_4px_rgba(255,255,255,0.5)]" />
            <div className="absolute inset-[29%] grid place-items-center overflow-hidden rounded-full bg-[#e11d2e] shadow-[inset_0_0_0_3px_#c41425]">
              {track?.artwork ? (
                <Image src={track.artwork} alt="" fill sizes="34px" className="object-cover" />
              ) : (
                <>
                  {/* Label print rings */}
                  <span className="absolute inset-[13%] rounded-full border border-white/25" />
                  <span className="absolute inset-x-[22%] top-[24%] h-px bg-white/35" />
                  <span className="absolute inset-x-[26%] bottom-[24%] h-px bg-white/35" />
                </>
              )}
              <span className="relative z-10 size-[18%] rounded-full bg-[#0a0a0a] shadow-[0_0_0_2px_rgba(255,255,255,0.12)]" />
            </div>
          </div>

          {/* Tonearm — swings onto the record while playing */}
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 overflow-visible transition-transform duration-500 ease-out"
            style={{
              transformOrigin: "88% -4%",
              transform: playing ? "rotate(8deg)" : "rotate(-8deg)",
            }}
          >
            <circle cx="88" cy="-4" r="5" fill="#6b7280" />
            <line
              x1="88"
              y1="-4"
              x2="72"
              y2="19"
              stroke="#9ca3af"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <circle cx="72" cy="19" r="5.5" fill="#22c55e" />
          </svg>
        </div>

        {/* Now-favorite details */}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground">
            <span
              className={cn(
                "size-1.5 rounded-full transition-colors",
                playing ? "bg-[#22c55e]" : "bg-muted-foreground/70",
              )}
              aria-hidden
            />
            {playing && <Equalizer />}
            Favorite
          </p>
          {hasTracks && track ? (
            <>
              <h3 className="mt-1 truncate text-[13.5px] font-semibold leading-snug tracking-tight text-foreground">
                {track.title}
              </h3>
              <p className="truncate text-[12px] leading-snug text-muted-foreground">
                {track.artist}
              </p>
            </>
          ) : (
            <>
              <h3 className="mt-1 truncate text-[13.5px] font-semibold leading-snug tracking-tight text-foreground">
                No favorite track yet
              </h3>
              <p className="truncate text-[12px] leading-snug text-muted-foreground">
                {playlist.externalUrl
                  ? "Open the playlist to listen"
                  : "Add one in src/data/playlist.ts"}
              </p>
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {hasTracks && track ? (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
              className="grid size-9 place-items-center rounded-full bg-[#22c55e] text-white shadow-[0_4px_12px_-4px_rgba(34,197,94,0.7)] transition-all hover:bg-[#16a34a] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-0 sm:size-10"
            >
              {playing ? (
                <Pause className="size-3.5 fill-current" />
              ) : (
                <Play className="size-3.5 translate-x-px fill-current" />
              )}
            </button>
          ) : playlist.externalUrl ? (
            <a
              href={playlist.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open playlist in a new tab"
              className="grid size-9 place-items-center rounded-full bg-[#22c55e] text-white shadow-[0_4px_12px_-4px_rgba(34,197,94,0.7)] transition-all hover:bg-[#16a34a] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-0 sm:size-10"
            >
              <Play className="size-3.5 translate-x-px fill-current" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-label="No favorite track configured yet"
              title="Add a track in src/data/playlist.ts"
              className="grid size-9 cursor-not-allowed place-items-center rounded-full bg-[#22c55e] text-white shadow-[0_4px_12px_-4px_rgba(34,197,94,0.7)] sm:size-10"
            >
              <Play className="size-3.5 translate-x-px fill-current" />
            </button>
          )}

          <button
            type="button"
            onClick={next}
            disabled={tracks.length < 2}
            aria-label="Next track"
            title={tracks.length < 2 ? "Add more tracks to enable skipping" : "Next track"}
            className="grid size-9 place-items-center rounded-full border border-border-strong/80 bg-white/40 text-foreground/80 backdrop-blur transition-colors hover:border-foreground/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 dark:bg-white/[0.06] sm:size-9"
          >
            <SkipForward className="size-3.5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
