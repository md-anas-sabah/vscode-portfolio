import type { Project } from "@/types";

/**
 * Public projects.
 *
 * Dev Finder and Walk Wardrobe come from the resume/brief. The Wild
 * Oasis, Worldwise and Wordle are restored from the legacy portfolio and
 * verified against their public GitHub repositories and live demos.
 * Everything else is kept as `draft: true` until Anas confirms
 * implementation details, screenshots, package names and public links —
 * see MANUAL_SETUP.md → "Projects to verify".
 */
export const projects: Project[] = [
  {
    slug: "dev-finder",
    title: "Dev Finder",
    category: "Personal project",
    status: "Open source",
    description:
      "A video chat and pair-programming application built with Next.js for connecting with developers in real time.",
    tech: [
      "typescript",
      "nextjs",
      "postgresql",
      "nodejs",
      "drizzle",
      "tailwindcss",
    ],
    links: {
      github: "https://github.com/md-anas-sabah/dev-finder",
    },
    cover: "/images/projects/dev-finder.jpg",
    coverAlt:
      "Dev Finder landing screen — 'Connect with skilled developers for online pairing sessions' over a dark background",
    featured: true,
    highlights: [
      "Pair-programming workflows",
      "Incremental Static Regeneration",
      "Responsive interface with a performance-focused implementation",
    ],
    overview: [
      "Dev Finder is a pair-programming platform built with Next.js 14. It pairs video chat with a shared coding workspace so two developers can review, debug, and build together without stitching together separate tools.",
      "The project is an exploration of real-time product UX on top of a modern Next.js stack: video sessions, fast navigation, and data fetching that stays out of the way.",
    ],
    problem: [
      "Remote pair programming usually means juggling a video call, a shared editor, and a chat thread. Dev Finder brings those workflows into one focused surface so a session can start quickly and stay on task.",
    ],
    motivation: [
      "I wanted to go deep on two things at once: real-time collaboration UX and a production-minded Next.js architecture. Pair programming sits at the intersection of both, and it is a product I would personally use.",
    ],
    implementation: [
      "The interface is built with Next.js 14 App Router and TypeScript, styled with Tailwind CSS. PostgreSQL stores application data and is accessed through Drizzle ORM from Node.js server routes.",
      "Pages that do not depend on a live session are rendered with Incremental Static Regeneration so they stay fast and cacheable while remaining fresh. Components are organised around the pairing flow, with a responsive layout that works from small laptops up to wide monitors.",
    ],
    features: [
      "Video chat rooms for one-to-one pairing sessions",
      "Pair-programming workflow built around a shared session",
      "Incrementally regenerated static pages for fast repeat visits",
      "Responsive interface across desktop and mobile viewports",
      "Type-safe data access with Drizzle ORM and PostgreSQL",
    ],
    engineeringDecisions: [
      {
        title: "Incremental Static Regeneration for non-session pages",
        detail:
          "Public pages are statically rendered and revalidated in the background, so they are served quickly while still picking up fresh content without a full rebuild.",
      },
      {
        title: "Type-safe database layer with Drizzle ORM",
        detail:
          "Schema definitions live in TypeScript and are shared between queries and application code, catching schema drift at compile time instead of in production.",
      },
      {
        title: "Performance-focused UI defaults",
        detail:
          "Tailwind CSS keeps styles local to components, and the layout is built to avoid unnecessary client JavaScript on routes that do not need it.",
      },
    ],
    architecture: {
      summary:
        "Next.js serves static and dynamic routes; session features talk to Node.js server handlers backed by PostgreSQL through Drizzle ORM.",
      layers: [
        {
          label: "Client",
          nodes: ["Next.js App Router", "Video chat UI", "Pairing workspace"],
        },
        {
          label: "Server",
          nodes: ["Next.js route handlers", "Node.js runtime", "ISR cache"],
        },
        {
          label: "Data",
          nodes: ["Drizzle ORM", "PostgreSQL"],
        },
      ],
    },
    stackTable: [
      { layer: "Language", tools: "TypeScript" },
      { layer: "Framework", tools: "Next.js 14 (App Router)" },
      { layer: "Styling", tools: "Tailwind CSS" },
      { layer: "Runtime", tools: "Node.js" },
      { layer: "Database", tools: "PostgreSQL" },
      { layer: "ORM", tools: "Drizzle ORM" },
    ],
    screenshots: [
      {
        src: "/images/projects/dev-finder.jpg",
        alt: "Dev Finder landing page with headline and get started button",
        caption: "Landing experience for starting a pairing session.",
      },
    ],
    challenges: [
      {
        title: "Keeping static pages fast while data changes",
        challenge:
          "Public pages needed to be fast to serve but still reflect updated content without a full rebuild on every change.",
        solution:
          "Used Incremental Static Regeneration so pages are statically served and refreshed in the background after deployment.",
      },
    ],
    outcomes: [
      "A working pair-programming platform built end-to-end with Next.js 14, TypeScript, PostgreSQL, Drizzle ORM and Tailwind CSS.",
      "Static rendering with ISR for fast page loads alongside dynamic session flows.",
    ],
    futureImprovements: [
      "Add room-level scheduling and calendar invites",
      "Introduce a shared code editor with language presets",
      "Add session history and reconnect support",
    ],
    lessonsLearned: [
      "Pair-programming products live or die on session setup time; every extra step before the call is a place users drop off.",
      "Choosing ISR for static routes and dynamic rendering for live sessions keeps both halves simple.",
    ],
  },
  {
    slug: "walk-wardrobe",
    title: "Walk Wardrobe",
    category: "Personal project",
    status: "Open source",
    description:
      "An e-commerce application with an optimized rendering and data-fetching architecture for a faster storefront.",
    tech: [
      "javascript",
      "nextjs",
      "postgresql",
      "nodejs",
      "firebase",
      "redux",
      "strapi",
      "tailwindcss",
    ],
    links: {
      github: "https://github.com/md-anas-sabah/walk-wardrobe",
    },
    cover: "/images/projects/walk-wardrobe.jpg",
    coverAlt:
      "Walk Wardrobe storefront hero with the headline 'Best Fashion Collection' and a shopper holding bags",
    featured: true,
    highlights: [
      "SSR and SSG rendering strategy",
      "15% improvement in retention",
      "25% reduction in data-transfer time",
    ],
    overview: [
      "Walk Wardrobe is an e-commerce storefront built to explore how rendering and data-fetching decisions affect real shopping metrics.",
      "It combines server-side rendering for dynamic content with static generation for catalogue pages, backed by a headless Strapi content layer and a PostgreSQL database.",
    ],
    problem: [
      "Online storefronts often trade away speed for flexibility. Walk Wardrobe set out to keep product pages fast and cacheable while still supporting dynamic cart and customer state.",
    ],
    motivation: [
      "I wanted to measure frontend architecture decisions against outcomes that matter to a business — page load performance, data-transfer cost, and whether shoppers come back.",
    ],
    implementation: [
      "Built with Next.js 13 and JavaScript, using SSR for personalised and dynamic views and SSG for catalogue content. Redux manages client state, Firebase handles authentication, and Strapi acts as the headless CMS over PostgreSQL.",
      "API data fetching was tuned to reduce payload size and transfer time, while Tailwind CSS keeps the storefront styling consistent across breakpoints.",
    ],
    features: [
      "Product catalogue with category browsing",
      "Cart and checkout flow",
      "Authentication with Firebase",
      "Headless content management through Strapi",
      "Global client state managed with Redux",
    ],
    engineeringDecisions: [
      {
        title: "SSR + SSG instead of a single rendering mode",
        detail:
          "Catalogue and marketing pages are statically generated, while user-specific views are rendered on the server per request. Each page gets the rendering strategy that fits its data.",
      },
      {
        title: "Redux for predictable cart and session state",
        detail:
          "Centralising client state made cart and account interactions consistent across pages and contributed to a 15% improvement in retention as reported in the resume.",
      },
      {
        title: "Lean API responses through Strapi",
        detail:
          "Reshaping and trimming API payloads reduced data-transfer time by 25% as reported in the resume.",
      },
    ],
    architecture: {
      summary:
        "A Next.js 13 storefront mixes SSG catalogue pages with SSR dynamic pages. Redux handles client state, Firebase handles auth, and Strapi exposes content from PostgreSQL.",
      layers: [
        {
          label: "Client",
          nodes: ["Next.js 13 pages", "Redux store", "Tailwind UI"],
        },
        {
          label: "Rendering",
          nodes: ["SSG catalogue", "SSR dynamic views", "Firebase auth"],
        },
        {
          label: "Data",
          nodes: ["Strapi CMS", "PostgreSQL"],
        },
      ],
    },
    stackTable: [
      { layer: "Language", tools: "JavaScript" },
      { layer: "Framework", tools: "Next.js 13" },
      { layer: "Styling", tools: "Tailwind CSS" },
      { layer: "State", tools: "Redux" },
      { layer: "Auth", tools: "Firebase" },
      { layer: "CMS", tools: "Strapi" },
      { layer: "Runtime", tools: "Node.js" },
      { layer: "Database", tools: "PostgreSQL" },
    ],
    screenshots: [
      {
        src: "/images/projects/walk-wardrobe.jpg",
        alt: "Walk Wardrobe homepage with navigation and fashion collection hero",
        caption: "Storefront homepage with catalogue navigation.",
      },
    ],
    challenges: [
      {
        title: "Balancing dynamic personalisation with fast catalogue pages",
        challenge:
          "Product and marketing pages need to load instantly, while cart and account views depend on the current user.",
        solution:
          "Split pages by data needs: statically generate catalogue content and render personalised views on the server, then optimise Strapi responses to cut transfer time by 25%.",
      },
      {
        title: "Keeping state consistent across the storefront",
        challenge:
          "Cart, auth, and product interactions spanned many pages and risked drifting out of sync.",
        solution:
          "Used Redux as the single client-side source of truth for cart and session state, supporting a 15% retention improvement as reported in the resume.",
      },
    ],
    outcomes: [
      "A full e-commerce application with authentication, catalogue, cart, and CMS-backed content.",
      "15% improvement in retention through Redux-powered state management (resume).",
      "25% reduction in data-transfer time through optimised API data fetching with Strapi (resume).",
    ],
    futureImprovements: [
      "Add end-to-end checkout tests",
      "Introduce image optimisation and responsive product media",
      "Add order tracking and post-purchase emails",
    ],
    lessonsLearned: [
      "Rendering strategy is a product decision, not just a technical one — it shows up in retention and data cost.",
      "A headless CMS keeps content work independent from storefront releases only when the API contract is kept lean.",
    ],
  },

  {
    slug: "the-wild-oasis",
    title: "The Wild Oasis",
    category: "Personal project",
    status: "Live",
    description:
      "A hotel management dashboard for cabins, bookings, guests and check-ins, built with React, Supabase and TanStack Query.",
    tech: [
      "react",
      "javascript",
      "supabase",
      "tanstack-query",
      "styled-components",
      "recharts",
      "react-router",
      "react-hook-form",
      "vite",
    ],
    links: {
      github: "https://github.com/md-anas-sabah/the-world-oasis",
      live: "https://hms-world-oasis.vercel.app/",
    },
    cover: "/images/projects/the-wild-oasis.jpg",
    coverAlt:
      "The Wild Oasis cabins dashboard with sidebar navigation, filters, cabin table and sample data controls",
    featured: true,
    highlights: [
      "Cabins, bookings and guest management",
      "Supabase auth + database",
      "Dashboard analytics with Recharts",
    ],
    overview: [
      "The Wild Oasis is a hotel management application for cabin rental staff. It brings cabins, bookings, guest records, check-ins and settings into one authenticated dashboard.",
      "The app is built with React and styled-components on the frontend, with Supabase providing authentication and the database, and TanStack Query handling server state and cache invalidation.",
    ],
    problem: [
      "Small hotel teams often track cabins, bookings and guest details across spreadsheets and messages. The Wild Oasis consolidates those daily operations into a single dashboard where staff can see what needs attention today and act on it.",
    ],
    motivation: [
      "I wanted to build a complete, production-shaped React application — authentication, protected routes, CRUD flows, server-state management, charts and dark mode — rather than another isolated UI demo.",
    ],
    implementation: [
      "React Router defines protected application routes for the dashboard, bookings, cabins, guests, settings and account pages. TanStack Query reads and writes Supabase data through feature-specific hooks, with cache invalidation after create, edit, delete and check-in mutations so every screen stays in sync.",
      "Forms are managed with React Hook Form and validated before they reach Supabase. Styled-components provides the theme-aware UI, Recharts renders booking and stay statistics, and react-hot-toast reports mutation outcomes.",
    ],
    features: [
      "Dashboard with booking and stay statistics and charts",
      "Cabin management with create, edit, delete, filtering and sorting",
      "Booking list, booking detail and check-in flow",
      "Today's activity panel for arrivals and departures",
      "Guest and user management",
      "Supabase authentication, sign-up, profile and password updates",
      "Hotel settings and account pages",
      "Light and dark mode",
      "Sample data uploader for trying the dashboard with seeded records",
    ],
    engineeringDecisions: [
      {
        title: "Server state owned by TanStack Query",
        detail:
          "Each feature exposes small query and mutation hooks. Mutations invalidate the affected query keys so tables, dashboards and detail views update without manual refreshes.",
      },
      {
        title: "Supabase for auth and data in one service",
        detail:
          "Authentication sessions and Postgres tables live in Supabase, letting protected routes and row queries share the same client without a separate custom backend.",
      },
      {
        title: "Reusable table operations",
        detail:
          "Filtering, sorting and pagination controls are composed from shared table-operation components, so the cabins and bookings tables stay consistent while exposing different filters.",
      },
      {
        title: "Theme-aware styling with styled-components",
        detail:
          "A dark mode context drives global styles and component tokens, so the whole dashboard switches theme without per-page overrides.",
      },
    ],
    architecture: {
      summary:
        "A React single-page app styled with styled-components. React Router guards the dashboard, TanStack Query manages server state over Supabase, and feature hooks wrap every read and write.",
      layers: [
        {
          label: "Client",
          nodes: ["React", "React Router", "styled-components"],
        },
        {
          label: "State",
          nodes: ["TanStack Query", "React Hook Form", "Dark mode context"],
        },
        {
          label: "Services",
          nodes: ["Supabase Auth", "Supabase Database", "Recharts"],
        },
      ],
    },
    stackTable: [
      { layer: "UI", tools: "React, styled-components" },
      { layer: "Routing", tools: "React Router" },
      { layer: "Server state", tools: "TanStack Query" },
      { layer: "Forms", tools: "React Hook Form" },
      { layer: "Auth & database", tools: "Supabase" },
      { layer: "Charts", tools: "Recharts" },
      { layer: "Build", tools: "Vite" },
    ],
    screenshots: [
      {
        src: "/images/projects/the-wild-oasis.jpg",
        alt: "The Wild Oasis cabins page showing sidebar, filters and cabin table",
        caption: "Cabin management with filters, sorting and sample data actions.",
      },
    ],
    challenges: [
      {
        title: "Keeping cached data consistent after mutations",
        challenge:
          "Creating or editing a cabin or check-in changes several views — the table, dashboard stats and today's activity — so stale data could easily linger.",
        solution:
          "Every mutation goes through a dedicated hook that invalidates the relevant query keys on success, keeping all consumers in sync with the server.",
      },
      {
        title: "Protecting the dashboard without duplicating checks",
        challenge:
          "Every internal page requires an authenticated user, and unauthenticated visitors should be redirected cleanly.",
        solution:
          "A Supabase-backed auth session feeds a ProtectedRoute wrapper around the layout, redirecting to login when there is no session and preserving the intended destination.",
      },
    ],
    outcomes: [
      "A complete hotel management dashboard covering cabins, bookings, guests, check-ins, settings and analytics.",
      "Authenticated CRUD flows backed by Supabase with TanStack Query cache management.",
      "A deployed live demo seeded with sample data for exploring the dashboard.",
    ],
    futureImprovements: [
      "Add automated tests around booking and check-in flows",
      "Support multi-property or multi-tenant accounts",
      "Add printable invoices and booking confirmation emails",
    ],
    lessonsLearned: [
      "Server-state libraries pay off most when mutations and reads are designed together around query keys.",
      "Authentication and authorization decisions are easier when the session model is settled before building protected screens.",
    ],
  },
  {
    slug: "worldwise",
    title: "Worldwise",
    category: "Personal project",
    status: "Live",
    description:
      "A travel tracking app that records visited cities on an interactive Leaflet map with notes, dates and a country summary.",
    tech: [
      "react",
      "javascript",
      "leaflet",
      "react-router",
      "context-api",
      "json-server",
    ],
    links: {
      github: "https://github.com/md-anas-sabah/worldwise",
      live: "https://worldwisev1.netlify.app/",
    },
    cover: "/images/projects/worldwise.jpg",
    coverAlt:
      "Worldwise travel tracker showing a city entry form beside an interactive map of India",
    featured: true,
    highlights: [
      "Interactive Leaflet travel map",
      "City log with dates and notes",
      "Protected routes with fake auth",
    ],
    overview: [
      "Worldwise is a travel diary built around a map. Signed-in users log cities they have visited, attach dates and notes, and see their travels visualised as markers alongside a country-level summary.",
      "It is a React single-page application that combines React Router, the Context API, Leaflet maps and a REST API to explore how map-heavy interfaces and client state fit together.",
    ],
    problem: [
      "Trips are usually scattered across photos, notes and memory. Worldwise gives each visited city a precise place on a map and turns those entries into a browsable record of where you have been.",
    ],
    motivation: [
      "I wanted hands-on experience with interactive geospatial UI — map events, geolocation — together with routing and state management patterns for a multi-view React app.",
    ],
    implementation: [
      "React Router drives a marketing homepage plus a protected /app area. AuthContext and CitiesContext use reducers to manage the signed-in user and the city list, and the city list is fetched from and written to a REST endpoint (json-server locally, with a hosted API for the deployed app).",
      "The city form supports searching coordinates, manual map interaction and a 'use your position' button powered by the browser geolocation API. Leaflet renders the markers and the map recentres on the selected city, while date pickers and text notes capture trip details.",
    ],
    features: [
      "Protected travel dashboard with side panel",
      "City list and per-city detail view",
      "Countries summary grouped from visited cities",
      "Interactive Leaflet map with markers and zoom controls",
      "Add-city form with geolocation and date picker",
      "Delete cities from the list or detail view",
      "Fake authentication with login and logout",
      "Marketing homepage, product and pricing pages",
    ],
    engineeringDecisions: [
      {
        title: "Context reducers for app state",
        detail:
          "Auth and city data live in dedicated contexts backed by useReducer, giving every page predictable loading, error, create and delete transitions without prop drilling.",
      },
      {
        title: "URL-driven map and form state",
        detail:
          "Map coordinates and the selected city are derived from URL params, so browser back/forward and deep links restore the right view naturally.",
      },
      {
        title: "REST API boundary via json-server",
        detail:
          "Cities are fetched and mutated over a simple REST endpoint, keeping data access separate from React components and making it easy to swap in a hosted backend.",
      },
    ],
    architecture: {
      summary:
        "A React SPA with HashRouter routes. AuthContext and CitiesContext own client state, Leaflet renders the map view and a REST API stores city records.",
      layers: [
        {
          label: "Client",
          nodes: ["React", "React Router", "React Datepicker"],
        },
        {
          label: "State",
          nodes: ["AuthContext", "CitiesContext", "useReducer"],
        },
        {
          label: "Map & data",
          nodes: ["Leaflet", "Geolocation API", "REST API"],
        },
      ],
    },
    stackTable: [
      { layer: "UI", tools: "React, CSS Modules" },
      { layer: "Routing", tools: "React Router" },
      { layer: "State", tools: "Context API + useReducer" },
      { layer: "Maps", tools: "Leaflet, react-leaflet" },
      { layer: "API", tools: "REST, json-server" },
      { layer: "Build", tools: "Create React App" },
    ],
    screenshots: [
      {
        src: "/images/projects/worldwise.jpg",
        alt: "Worldwise form with city name, visit date and notes next to a map",
        caption: "Adding Visavadar to the travel log beside the live map.",
      },
    ],
    challenges: [
      {
        title: "Keeping the map and URL in sync",
        challenge:
          "Selecting a city, closing the panel and adding a new city all change what the map should show, and reloading a page should land on the same view.",
        solution:
          "Map position and selected city are derived from URL parameters, so navigation through the browser and UI actions share one source of truth.",
      },
      {
        title: "Loading and error states across views",
        challenge:
          "Cities are loaded asynchronously and can be opened from a fresh page, while the detail view also needs the selected city.",
        solution:
          "The cities reducer tracks loading, error and current-city state, while the detail view fetches the individual city by id when needed.",
      },
    ],
    outcomes: [
      "A complete travel-tracking app with map visualisation, city CRUD and country summaries.",
      "Authentication guards and shared state implemented with React Context and reducers.",
      "A deployed live demo on Netlify.",
    ],
    futureImprovements: [
      "Replace fake auth with a real authentication service",
      "Add photo attachments to city entries",
      "Add trip grouping and date-range filtering",
    ],
    lessonsLearned: [
      "Maps are much easier to reason about when their position comes from the URL rather than duplicated component state.",
      "A small reducer-based context scales comfortably for a few related entities such as cities and auth state.",
    ],
  },
  {
    slug: "wordle",
    title: "Wordle",
    category: "Personal project",
    status: "Live",
    description:
      "A Wordle clone with a 6x5 board, physical and on-screen keyboard, tile flip animations, light/dark mode and win/lose modals.",
    tech: ["react", "typescript", "tailwindcss", "vite"],
    links: {
      github: "https://github.com/md-anas-sabah/Wordle",
      live: "https://wordle-six-bay.vercel.app/",
    },
    cover: "/images/projects/wordle.jpg",
    coverAlt:
      "Wordle dark-mode board showing coloured letter tiles and an on-screen keyboard",
    featured: true,
    highlights: [
      "Six-guess Wordle game logic",
      "Physical + on-screen keyboard",
      "Light and dark modes",
    ],
    overview: [
      "Wordle is a browser implementation of the daily word-guessing game. Players get six attempts to guess a five-letter word, with each guess colour-coded green, yellow or grey against the hidden solution.",
      "The app is built with React, TypeScript, Tailwind CSS and Vite, with the game's state transitions wrapped in a custom hook.",
    ],
    problem: [
      "I wanted a small but behaviour-rich project to practise state machines, keyboard handling, animations and persistence in a strict TypeScript setup.",
    ],
    motivation: [
      "Wordle has deceptively intricate state: repeated letters, per-turn colouring, shake feedback and end-of-game handling. Rebuilding it cleanly was a good exercise in deriving behaviour from a single game state.",
    ],
    implementation: [
      "A useStore hook owns the solution, current guess, guesses, turn count, used keyboard keys, shake state and win/lose status. The formatGuess routine scores duplicates correctly by consuming matched letters before assigning yellow highlights.",
      "A global keyup listener and an on-screen keypad share the same input handler, while Tailwind CSS powers the tile flip and win animations and the light/dark themes. A persisted dark-mode preference and a responsive modal report results at the end of a game.",
    ],
    features: [
      "Six-row, five-column game board with live current guess",
      "Green, yellow and grey tile scoring with duplicate-letter handling",
      "On-screen QWERTY keypad that reflects used letters",
      "Physical keyboard input for letters, Enter and Backspace",
      "Tile flip and win animations plus an invalid-word shake",
      "Win and lose modal with the hidden word revealed",
      "Light and dark mode with system preference detection",
      "Responsive layout for desktop and mobile",
    ],
    engineeringDecisions: [
      {
        title: "One hook for the game's state machine",
        detail:
          "useStore centralises every state transition: input validation, guess formatting, keypad colour updates, win detection and game-over modal handling.",
      },
      {
        title: "Correct scoring for repeated letters",
        detail:
          "The formatter marks exact-position greens first and only then checks remaining letters for yellows, preventing a letter from being highlighted twice.",
      },
      {
        title: "Unified input from keyboard and touch",
        detail:
          "Both the window keyup listener and the on-screen keypad feed the same input handler, so the rules stay identical regardless of the input device.",
      },
    ],
    architecture: {
      summary:
        "A Vite-powered React + TypeScript app. useStore holds the game state, Board/Tile components render the grid and Keypad handles on-screen input with Tailwind styling.",
      layers: [
        {
          label: "UI",
          nodes: ["React", "Tailwind CSS", "Board & Keypad"],
        },
        {
          label: "Game logic",
          nodes: ["useStore", "word validation", "keyboard events"],
        },
        {
          label: "Tooling",
          nodes: ["TypeScript", "Vite"],
        },
      ],
    },
    stackTable: [
      { layer: "UI", tools: "React, Tailwind CSS" },
      { layer: "Language", tools: "TypeScript" },
      { layer: "State", tools: "Custom React hook" },
      { layer: "Feedback", tools: "react-hot-toast, react-responsive-modal" },
      { layer: "Build", tools: "Vite" },
    ],
    screenshots: [
      {
        src: "/images/projects/wordle.jpg",
        alt: "Wordle game in dark mode with coloured guesses on the board and keyboard",
        caption: "Dark-mode game board with colour-coded guesses and used-key keypad.",
      },
    ],
    challenges: [
      {
        title: "Scoring words with repeated letters",
        challenge:
          "A naive pass can mark the same letter green and yellow or count a letter more times than it appears in the solution.",
        solution:
          "The solution is copied into a mutable array; greens consume their letters first, then remaining letters are checked for yellows against what is left.",
      },
      {
        title: "Supporting keyboard and touch input consistently",
        challenge:
          "Physical keyboard events and on-screen keypad taps need the same rules for letter entry, submitting and backspacing, including during animations.",
        solution:
          "All input is routed through one handler in useStore with a keyboard-enable flag, so both input paths respect the same turn and game-over checks.",
      },
    ],
    outcomes: [
      "A complete, playable Wordle game with correct scoring, animations and end-game feedback.",
      "Typed game logic and components built with TypeScript and Vite.",
      "A responsive live demo with light and dark themes.",
    ],
    futureImprovements: [
      "Add a daily-word mode with a shareable result grid",
      "Persist game progress across page reloads",
      "Add unit tests for the guess-scoring logic",
    ],
    lessonsLearned: [
      "Animation timing and game state are easier to manage when the state transitions live in one hook rather than inside individual tiles.",
      "Small games are a good place to practise strict TypeScript modelling of rules and edge cases.",
    ],
  },

  /* ────────────────────────────────────────────────────────────────
     DRAFTS — not rendered publicly. Verify each entry (implementation
     status, screenshots, package name, public links) and flip
     `draft: false` when ready. Professional work must never include
     confidential details or private source code.
     ──────────────────────────────────────────────────────────────── */
  {
    slug: "connie-crm",
    title: "Connie CRM",
    category: "Professional project",
    status: "Professional work",
    draft: true,
    confidential: true,
    description:
      "CRM product developed at Connie AI, onboarding 23 design partners in eight weeks.",
    tech: ["mcp"],
    links: {},
    cover: "/banners/signal-schematic.svg",
    coverAlt: "Abstract schematic cover",
    featured: false,
    highlights: ["23 design partners onboarded in 8 weeks"],
    overview: [],
    problem: [],
    motivation: [],
    implementation: [],
    features: [],
    engineeringDecisions: [],
    stackTable: [],
    screenshots: [],
    challenges: [],
    outcomes: [],
    futureImprovements: [],
    lessonsLearned: [],
  },
  {
    slug: "mcp-connect",
    title: "MCP Connect",
    category: "Professional project",
    status: "Professional work",
    draft: true,
    confidential: true,
    description:
      "Onboarding flow for connecting custom MCP tool servers to Connie AI's agents.",
    tech: ["mcp"],
    links: {},
    cover: "/banners/signal-schematic.svg",
    coverAlt: "Abstract schematic cover",
    featured: false,
    highlights: ["OAuth discovery, dynamic client registration, encrypted tokens"],
    overview: [],
    problem: [],
    motivation: [],
    implementation: [],
    features: [],
    engineeringDecisions: [],
    stackTable: [],
    screenshots: [],
    challenges: [],
    outcomes: [],
    futureImprovements: [],
    lessonsLearned: [],
  },
  {
    slug: "marqait-automation",
    title: "MARQAIT Marketing Automation",
    category: "Professional project",
    status: "Professional work",
    draft: true,
    confidential: true,
    description:
      "AI-powered marketing automation platform with brandbook creation, campaign generation and an OCR creative editor.",
    tech: ["crewai", "openai", "claude"],
    links: {},
    cover: "/banners/signal-schematic.svg",
    coverAlt: "Abstract schematic cover",
    featured: false,
    highlights: ["Brandbooks, campaigns, OCR-powered creative editing"],
    overview: [],
    problem: [],
    motivation: [],
    implementation: [],
    features: [],
    engineeringDecisions: [],
    stackTable: [],
    screenshots: [],
    challenges: [],
    outcomes: [],
    futureImprovements: [],
    lessonsLearned: [],
  },
  {
    slug: "brainscale",
    title: "Brainscale",
    category: "Personal project",
    status: "In Development",
    draft: true,
    description: "A social media usage tracking platform.",
    tech: [],
    links: {},
    cover: "/banners/signal-schematic.svg",
    coverAlt: "Abstract schematic cover",
    featured: false,
    highlights: [],
    overview: [],
    problem: [],
    motivation: [],
    implementation: [],
    features: [],
    engineeringDecisions: [],
    stackTable: [],
    screenshots: [],
    challenges: [],
    outcomes: [],
    futureImprovements: [],
    lessonsLearned: [],
  },
  {
    slug: "huddle-x",
    title: "Huddle X",
    category: "Personal project",
    status: "In Development",
    draft: true,
    description: "A virtual collaboration platform.",
    tech: [],
    links: {},
    cover: "/banners/signal-schematic.svg",
    coverAlt: "Abstract schematic cover",
    featured: false,
    highlights: [],
    overview: [],
    problem: [],
    motivation: [],
    implementation: [],
    features: [],
    engineeringDecisions: [],
    stackTable: [],
    screenshots: [],
    challenges: [],
    outcomes: [],
    futureImprovements: [],
    lessonsLearned: [],
  },
  {
    slug: "async-task-runner",
    title: "Async Task Runner",
    category: "Open source",
    status: "In Development",
    draft: true,
    description: "An open-source async task runner npm package.",
    tech: ["typescript"],
    links: {},
    cover: "/banners/signal-schematic.svg",
    coverAlt: "Abstract schematic cover",
    featured: false,
    highlights: ["Published npm package with TypeScript support"],
    overview: [],
    problem: [],
    motivation: [],
    implementation: [],
    features: [],
    engineeringDecisions: [],
    stackTable: [],
    screenshots: [],
    challenges: [],
    outcomes: [],
    futureImprovements: [],
    lessonsLearned: [],
  },
];

export const publishedProjects = projects.filter((p) => !p.draft);

export function getProjectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getPublishedProjectBySlug(slug: string) {
  return publishedProjects.find((p) => p.slug === slug);
}

export function getPublishedProjectSlugs() {
  return publishedProjects.map((p) => p.slug);
}
