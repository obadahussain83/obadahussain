export interface Reel {
  /** Vertical (9:16) video in /public/reels. Keep it compressed (~720p, a few MB). */
  video: string;
  /** Cover image shown before the video loads. */
  poster: string;
}

/**
 * Add / remove / reorder reels freely. Titles live in i18n/dict.ts
 * (reels.items), index-aligned with this array.
 */
export const reels: Reel[] = [
  { video: "/reels/site-tour.mp4", poster: "/reels/site-tour.jpg" },
  { video: "/reels/addha.mp4", poster: "/reels/addha.jpg" },
  { video: "/reels/digital-invitations.mp4", poster: "/reels/digital-invitations.jpg" },
];
