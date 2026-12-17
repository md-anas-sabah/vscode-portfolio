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
export const favourites: FavouriteEntry[] = [];

export const musicRecommendations: FavouriteEntry[] = [];
