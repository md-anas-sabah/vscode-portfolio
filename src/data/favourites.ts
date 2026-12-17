import type { FavouriteEntry } from "@/types";

/**
 * Favourite movies and TV series.
 *
 * Left empty on purpose — no favourites were supplied, and only confirmed
 * titles should be published. Add entries here to populate /favourites:
 *
 * {
 *   slug: "title-slug",
 *   title: "Title",
 *   year: 2024,
 *   poster: "/images/favourites/poster.jpg", // use a legitimate poster source you are allowed to reference
 *   kind: "movie",                            // "movie" | "series"
 *   note: "Why I love it.",
 *   link: "https://…",
 * }
 */
export const favourites: FavouriteEntry[] = [
  {
    slug: "one-piece",
    title: "One Piece",
    year: 1999,
    poster: "/images/favourites/one-piece.jpg",
    kind: "series",
  },
  {
    slug: "naruto",
    title: "Naruto",
    year: 2002,
    poster: "/images/favourites/naruto.jpg",
    kind: "series",
  },
  {
    slug: "friends",
    title: "Friends",
    year: 1994,
    poster: "/images/favourites/friends.webp",
    kind: "series",
  },
  {
    slug: "big-bang-theory",
    title: "The Big Bang Theory",
    year: 2007,
    poster: "/images/favourites/ttbb.webp",
    kind: "series",
  },
];

export const musicRecommendations: FavouriteEntry[] = [];
