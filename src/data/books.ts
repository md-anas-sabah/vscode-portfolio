import type { BookEntry } from "@/types";

/**
 * Personal bookshelf.
 *
 * Left empty on purpose — no book preferences were supplied and the
 * bookshelf must only show books Anas has actually read or selected.
 * Add entries here to populate /books:
 *
 * {
 *   slug: "book-slug",
 *   title: "Book title",
 *   author: "Author",
 *   cover: "/images/books/cover.jpg",
 *   status: "Read",            // "Reading" | "Read" | "Want to read"
 *   note: "A short personal note.",
 *   rating: 5,                  // optional, 1–5
 *   link: "https://…",          // optional
 * }
 */
export const books: BookEntry[] = [
  {
    slug: "one-piece",
    title: "One Piece",
    author: "Eiichiro Oda",
    cover: "/images/books/one-piece.jpg",
    status: "Read",
    rating: 5,
    link: "https://en.wikipedia.org/wiki/One_Piece",
  },
  {
    slug: "ai-agents-action",
    title: "AI Agents in Action",
    author: "Michael Lanham",
    cover: "/images/books/ai-agents-action.webp",
    status: "Read",
    rating: 4,
    link: "https://www.manning.com/books/ai-agents-in-action",
  },
];
