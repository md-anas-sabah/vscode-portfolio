/**
 * Central site configuration.
 * Update values here — every page, terminal command, command-palette entry
 * and structured-data block reads from this object.
 */
export const siteConfig = {
  name: "Md Anas Sabah",
  shortName: "Anas",
  initials: "AS",
  role: "Software Development Engineer",
  roles: [
    "Software Development Engineer",
    "Full Stack Engineer",
    "Frontend Engineer",
    "Backend Engineer",
    "AI Agents Engineer",
  ],
  location: {
    city: "Patna",
    region: "Bihar",
    country: "India",
    countryCode: "IN",
    timezone: "Asia/Kolkata",
    label: "Patna, Bihar, India",
  },
  email: "mdanassabah@gmail.com",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://anassabahportfolio.vercel.app",
  existingPortfolio: "https://anassabahportfolio.vercel.app/",
  github: {
    username: "md-anas-sabah",
    url: "https://github.com/md-anas-sabah",
  },
  linkedin: {
    label: "LinkedIn",
    url: "https://linkedin.com/in/md-anas-sabah/",
    handle: "in/md-anas-sabah",
  },
  devto: {
    username: "mdanassabah",
    url: "https://dev.to/mdanassabah",
    handle: "@mdanassabah",
  },
  /** Only profiles with real, supplied URLs appear anywhere on the site. */
  socials: [
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/md-anas-sabah",
      handle: "@md-anas-sabah",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://linkedin.com/in/md-anas-sabah/",
      handle: "in/md-anas-sabah",
    },
    {
      id: "devto",
      label: "DEV Community",
      href: "https://dev.to/mdanassabah",
      handle: "@mdanassabah",
    },
    {
      id: "email",
      label: "Email",
      href: "mailto:mdanassabah@gmail.com",
      handle: "mdanassabah@gmail.com",
    },
    {
      id: "resume",
      label: "Resume",
      href: "/resume",
      handle: "PDF",
    },
  ],
  availability: {
    status: "Open to opportunities",
    detail:
      "Open to full-time opportunities, remote roles, and freelance projects.",
  },
  intro:
    "I'm a Software Development Engineer passionate about building scalable full-stack applications, AI-powered products, secure backend systems, and real-time communication platforms. I enjoy taking complex features from initial architecture to production, improving system performance, and building products that solve meaningful problems.",
  shortIntro:
    "Software Development Engineer building scalable full-stack applications, AI-powered products, secure backends, and real-time communication platforms.",
  avatar: {
    illustrated: "/avatars/illustration.jpeg",
    photo: "/avatars/anas.jpg",
  },
  resume: {
    url: "/resume/md-anas-sabah-resume.pdf",
    fileName: "Md-Anas-Sabah-Resume.pdf",
    updated: "December 2026",
  },
  description:
    "Portfolio of Md Anas Sabah — Software Development Engineer in Patna, India, building scalable full-stack applications, AI-powered products, secure backends, and real-time communication platforms.",
  keywords: [
    "Md Anas Sabah",
    "Software Development Engineer",
    "Full-Stack Engineer",
    "AI Engineer",
    "Backend Engineer",
    "Next.js developer",
    "TypeScript",
    "Portfolio",
    "Patna",
    "India",
  ],
  /** Confirm this flag with Anas before publishing — see MANUAL_SETUP.md. */
  currentRoleConfirmed: true,
} as const;

export type SiteConfig = typeof siteConfig;

export const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
] as const;

export const moreNavItems = [
  { label: "Projects", href: "/projects", description: "Things I've designed and shipped" },
  { label: "Resume", href: "/resume", description: "Experience, skills and education" },
  { label: "Blog", href: "/blog", description: "Writing on engineering and products" },
  { label: "Guestbook", href: "/guestbook", description: "Leave a note for me" },
  { label: "Books", href: "/books", description: "My personal bookshelf" },
  { label: "Favourites", href: "/favourites", description: "Movies and series I love" },
] as const;

export const mainRoutes = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Projects", href: "/projects" },
  { label: "Resume", href: "/resume" },
  { label: "Blog", href: "/blog" },
  { label: "Guestbook", href: "/guestbook" },
  { label: "Books", href: "/books" },
  { label: "Favourites", href: "/favourites" },
] as const;
