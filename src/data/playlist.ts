import type { PlaylistConfig } from "@/types";

/**
 * Music configuration.
 *
 * No music preferences or licensed audio files were supplied, so the
 * player ships unconfigured and never autoplays. To activate it:
 *
 * 1. Add licensed audio files (your own music, royalty-free tracks, or
 *    tracks you have permission to host) to `public/audio/`.
 * 2. Add each track below with `audioSrc: "/audio/file.mp3"` and a
 *    `sourceUrl` pointing to the track's official page.
 * 3. Optionally set `externalUrl` to your public playlist (Spotify,
 *    YouTube Music, SoundCloud, etc.) so visitors can listen there.
 *
 * Example entry:
 * {
 *   id: "track-1",
 *   title: "Track title",
 *   artist: "Artist name",
 *   audioSrc: "/audio/track-1.mp3",
 *   sourceUrl: "https://example.com/official-track-page",
 * }
 */
export const playlist: PlaylistConfig = {
  title: "On repeat",
  tracks: [
    {

      id: "track-1",
      title: "Burn This Shit Down",
      artist: "Travis Scott",
      audioSrc: "/audio/track-1.mp3",
      sourceUrl: "https://www.youtube.com/watch?v=FTQVONPGlus",

    }
  ],
};

export const playlistChecklist = [
  "Add licensed audio files to public/audio/ (do not bundle copyrighted tracks).",
  "Register each track in src/data/playlist.ts with title, artist, audioSrc and sourceUrl.",
  "Optionally set externalUrl to your public streaming playlist.",
  "Volume and mute preferences are stored locally in the browser.",
];

export const playlistConfigured =
  playlist.tracks.length > 0 || Boolean(playlist.externalUrl);
