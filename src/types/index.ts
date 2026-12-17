export type TechCategoryId =
  | "languages"
  | "frontend"
  | "backend"
  | "data"
  | "ai"
  | "auth"
  | "cloud"
  | "architecture"
  | "tools";

export interface Technology {
  slug: string;
  name: string;
  category: TechCategoryId;
  href: string;
  /** Short monogram shown when Simple Icons has no logo for the technology. */
  monogram?: string;
}

export interface TechCategory {
  id: TechCategoryId;
  label: string;
  items: string[];
}

export interface EngineeringDecision {
  title: string;
  detail: string;
}

export interface Experience {
  slug: string;
  company: string;
  mark: string;
  logo?: string;
  role: string;
  start: string; // YYYY-MM
  end: string | null; // null = present
  display: string;
  location: string;
  current: boolean;
  /** Only set when explicitly confirmed — leave undefined if unknown. */
  employmentType?: string;
  website?: string;
  summary: string;
  responsibilities: string[];
  achievements: string[];
  tech: string[];
  overview: string[];
  engineeringDecisions: EngineeringDecision[];
  relatedProjects: string[];
}

export type ProjectStatus =
  | "Live"
  | "Open source"
  | "Completed"
  | "In Development"
  | "Professional work";

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  status: ProjectStatus;
  /** Draft entries are excluded from every public surface until verified. */
  draft?: boolean;
  description: string;
  tech: string[];
  links: {
    github?: string;
    live?: string;
  };
  cover: string;
  coverAlt: string;
  featured: boolean;
  highlights: string[];
  overview: string[];
  problem: string[];
  motivation: string[];
  implementation: string[];
  features: string[];
  engineeringDecisions: EngineeringDecision[];
  architecture?: {
    summary: string;
    layers: { label: string; nodes: string[] }[];
  };
  stackTable: { layer: string; tools: string }[];
  screenshots: ProjectScreenshot[];
  challenges: { title: string; challenge: string; solution: string }[];
  outcomes: string[];
  futureImprovements: string[];
  lessonsLearned: string[];
  /** Set for professional work — never link private repositories or confidential details. */
  confidential?: boolean;
}

export interface Achievement {
  title: string;
  detail: string;
  icon: "trophy" | "package" | "pen";
  /** Optional external link; when present the card becomes clickable. */
  href?: string;
  linkLabel?: string;
  /** Optional terminal snippet shown on package cards. */
  command?: string;
  packageName?: string;
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  start: string;
  end: string;
  display: string;
  location: string;
  highlights: string[];
}

export interface BookEntry {
  slug: string;
  title: string;
  author: string;
  cover: string;
  status: "Reading" | "Read" | "Want to read";
  note?: string;
  rating?: number;
  link?: string;
}

export interface FavouriteEntry {
  slug: string;
  title: string;
  year: number;
  poster: string;
  note?: string;
  link?: string;
  kind: "movie" | "series";
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  /** Licensed, self-hosted or user-owned audio file in /public/audio. */
  audioSrc?: string;
  artwork?: string;
  sourceUrl?: string;
}

export interface PlaylistConfig {
  title: string;
  /** External playlist link (Spotify / YouTube / etc.) supplied by Anas. */
  externalUrl?: string;
  tracks: MusicTrack[];
}

export interface OffTheClockItem {
  id: string;
  label: string;
  image: string;
  alt: string;
  caption?: string;
}

export interface BlogPostSummary {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  tags: string[];
  readingTime: number;
  source: "local" | "devto";
  url: string;
  coverImage?: string;
  devtoId?: number;
}

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface GuestbookEntry {
  id: string;
  authorName: string;
  authorAvatarUrl: string | null;
  message: string;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  likedByMe: boolean;
  isPinned: boolean;
  isHidden?: boolean;
  isApproved?: boolean;
  isOwner: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
