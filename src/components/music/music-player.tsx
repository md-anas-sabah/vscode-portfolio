"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  ExternalLink,
  ListMusic,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { playlist, playlistChecklist } from "@/data/playlist";
import { cn } from "@/lib/utils";

const VOLUME_KEY = "anas-music-volume";
const MUTED_KEY = "anas-music-muted";

function formatSeconds(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * Record-player-inspired custom music player.
 * Never autoplays: audio only starts after an explicit play click.
 * If no licensed audio is configured, shows an honest checklist instead.
 */
export function MusicPlayer() {
  const tracks = playlist.tracks;
  const hasTracks = tracks.length > 0;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayRef = useRef(false);
  const errorShownRef = useRef(false);

  const track = hasTracks ? (tracks[currentIndex] ?? tracks[0]!) : null;

  // Restore persisted volume / mute preferences (client-only storage).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const savedVolume = Number(window.localStorage.getItem(VOLUME_KEY));
      if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 1) {
        setVolume(savedVolume);
      }
      setMuted(window.localStorage.getItem(MUTED_KEY) === "true");
    } catch {
      // ignore
    }
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume));
      window.localStorage.setItem(MUTED_KEY, String(muted));
    } catch {
      // ignore
    }
  }, [volume, muted, hydrated]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted, currentIndex, hasTracks]);

  const playCurrent = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
    } catch {
      setPlaying(false);
      if (!errorShownRef.current) {
        errorShownRef.current = true;
        toast.error("Playback could not start. Check that the licensed audio file exists.");
      }
    }
  }, []);

  const handleTrackChange = (nextIndex: number, keepPlaying: boolean) => {
    autoPlayRef.current = keepPlaying;
    errorShownRef.current = false;
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setCurrentIndex(((nextIndex % tracks.length) + tracks.length) % tracks.length);
  };

  // When the track changes, optionally continue playback (only if the user
  // had already pressed play — never on initial page load).
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (autoPlayRef.current) void playCurrent();
    autoPlayRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !track?.audioSrc) {
      toast.error("This track has no audio source configured.");
      return;
    }
    if (playing) {
      audio.pause();
    } else {
      autoPlayRef.current = true;
      void playCurrent();
    }
  };

  const next = () => handleTrackChange(currentIndex + 1, playing);
  const previous = () => handleTrackChange(currentIndex - 1, playing);

  const onSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="surface-card overflow-hidden">
      {hasTracks && track && (
        <audio
          key={track.id}
          ref={audioRef}
          src={track.audioSrc}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => handleTrackChange(currentIndex + 1, true)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
          onError={() => setPlaying(false)}
        />
      )}

      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-4.5">
        {/* Record player */}
        <div className="relative mx-auto size-[88px] shrink-0 sm:mx-0">
          <div
            className={cn(
              "vinyl-disc absolute inset-0 rounded-full",
              playing && "animate-vinyl",
            )}
            style={{ animationPlayState: playing ? "running" : "paused" }}
            aria-hidden="true"
          >
            <div className="vinyl-label absolute inset-[27%] grid place-items-center overflow-hidden rounded-full">
              {track?.artwork ? (
                <Image
                  src={track.artwork}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              ) : (
                <Music2 className="size-3.5 text-accent-foreground/90" />
              )}
            </div>
            <div className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0b0d0f]" />
          </div>

          {/* Tonearm */}
          <svg
            viewBox="0 0 40 62"
            className="absolute -right-2.5 -top-1 hidden h-[62px] w-10 text-muted-foreground sm:block"
            aria-hidden="true"
          >
            <circle cx="29" cy="9" r="5" fill="var(--surface-muted)" stroke="currentColor" strokeWidth="1.5" />
            <g
              style={{
                transform: playing ? "rotate(0deg)" : "rotate(-20deg)",
                transformOrigin: "29px 9px",
                transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <path
                d="M29 9 L15 46"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect x="10" y="44" width="10" height="7" rx="2" fill="currentColor" />
            </g>
          </svg>
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow flex items-center gap-1.5">
              <ListMusic className="size-3 text-accent" />
              {playing ? "Now playing" : "On repeat"}
            </p>
            <span className="font-mono text-[10.5px] text-muted-foreground">
              {hasTracks ? `${currentIndex + 1} / ${tracks.length}` : "00 / 00"}
            </span>
          </div>

          {hasTracks && track ? (
            <>
              <div className="mt-1.5 flex items-baseline gap-2">
                <h3 className="truncate text-[14px] font-semibold tracking-tight text-foreground" aria-live="polite">
                  {track.title}
                </h3>
                {track.sourceUrl && (
                  <a
                    href={track.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-0.5 rounded text-[11px] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Source <ExternalLink className="size-2.5" />
                  </a>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{track.artist}</p>

              {/* Progress */}
              <div className="mt-3 flex items-center gap-2">
                <span className="w-8 shrink-0 text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                  {formatSeconds(currentTime)}
                </span>
                <div className="relative flex-1">
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.1}
                    value={Math.min(currentTime, duration || 0)}
                    onChange={(event) => onSeek(Number(event.target.value))}
                    aria-label="Playback position"
                    disabled={!duration}
                    className="range-accent block w-full disabled:opacity-50"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent/70"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
                  {formatSeconds(duration)}
                </span>
              </div>

              {/* Controls */}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={previous}
                    aria-label="Previous track"
                    className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <SkipBack className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? "Pause" : "Play"}
                    className="grid size-9 place-items-center rounded-full bg-accent text-accent-foreground shadow-sm transition-all hover:bg-accent-strong active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    {playing ? (
                      <Pause className="size-4" />
                    ) : (
                      <Play className="size-4 translate-x-px" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next track"
                    className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <SkipForward className="size-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                    aria-pressed={muted}
                    className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="size-3.5" />
                    ) : (
                      <Volume2 className="size-3.5" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={muted ? 0 : volume}
                    onChange={(event) => {
                      const nextVolume = Number(event.target.value);
                      setVolume(nextVolume);
                      if (nextVolume > 0) setMuted(false);
                    }}
                    aria-label="Volume"
                    className="range-accent w-20"
                  />
                </div>

                {playlist.externalUrl && (
                  <a
                    href={playlist.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 rounded-md text-[11.5px] font-medium text-accent transition-colors hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open playlist <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <div>
              <h3 className="mt-1.5 text-[14px] font-semibold tracking-tight text-foreground">
                {playlist.title} <span className="font-normal text-muted-foreground">— nothing queued yet</span>
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                The player is wired for licensed audio, but no tracks have been added to the
                playlist configuration yet. Nothing plays automatically.
              </p>
              {playlist.externalUrl && (
                <a
                  href={playlist.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-strong"
                >
                  Listen on the external playlist <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {!hasTracks && (
        <details className="group border-t border-border bg-surface-muted/40 px-4 py-2.5 text-xs">
          <summary className="cursor-pointer list-none select-none font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block transition-transform duration-200 group-open:rotate-90" aria-hidden>
                ▸
              </span>
              Enable playback — configuration checklist
            </span>
          </summary>
          <ol className="mt-2.5 space-y-1.5 pl-4 text-[11.5px] leading-relaxed text-muted-foreground">
            {playlistChecklist.map((item, index) => (
              <li key={item} className="relative list-none">
                <span className="absolute -left-4 font-mono text-[10px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
