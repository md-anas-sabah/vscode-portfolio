import type { Experience } from "@/types";

/**
 * Source of truth: Md Anas Sabah's resume (supplied PDF) + brief.
 * Only explicitly confirmed dates, locations, and technologies are listed.
 * Company logos come from their official websites (connie.ai, marqait.com, growhut.in).
 */
export const experiences: Experience[] = [
  {
    slug: "connie-ai",
    company: "Connie AI",
    mark: "C",
    logo: "/images/companies/connie-ai.svg",
    role: "Software Development Engineer",
    start: "2026-01",
    end: null,
    display: "January 2026 – Present",
    location: "London, United Kingdom",
    current: true,
    // employmentType intentionally omitted — not stated in the resume.
    summary:
      "Building Connie CRM and the MCP integration layer that connects custom tool servers with Connie's AI agents.",
    responsibilities: [
      "Led end-to-end development of Connie CRM, which onboarded 23 design partners in 8 weeks. Unified record updates from users and AI agents through shared database functions that enforce permissions and track who requested each change.",
      "Cut mean execution time for the busiest production analytics query by roughly 87% by replacing scheduled rollups and database triggers with on-demand queries over indexed data.",
      "Built MCP Connect onboarding so users could connect custom tool servers to Connie's AI agents. Implemented OAuth discovery, dynamic client registration, and encrypted token storage, with automatic recovery from token expiry during tool calls.",
      "Engineered a scalable CRM data architecture using PostgreSQL JSONB, supporting 18 configurable field types, atomic field-level updates, and a virtualized React data grid.",
      "Architected a dynamic analytics computation engine enabling independently configurable numerator and denominator expressions, timezone-aware aggregations, and reliable percentage-based KPIs with safeguards against missing data and division-by-zero errors.",
      "Engineered a permission-aware AI tool-calling infrastructure for Sam AI and custom agents, enabling intelligent CRM record manipulation, dynamic view configuration, and granular access control management through natural language while enforcing authorization boundaries.",
    ],
    achievements: [
      "Onboarded 23 design partners in eight weeks with Connie CRM.",
      "Reduced mean execution time of the busiest production analytics query by roughly 87% by replacing scheduled rollups and database triggers with on-demand queries over indexed data.",
      "Shipped MCP Connect with OAuth discovery, encrypted token storage, and automatic token-expiry recovery.",
      "Engineered a PostgreSQL JSONB CRM data architecture supporting 18 configurable field types and atomic field-level updates.",
    ],
    tech: [
      "nextjs",
      "react",
      "typescript",
      "nodejs",
      "tailwindcss",
      "postgresql",
      "sql",
      "vercel",
      "mcp",
      "playwright",
      "jest",
      "redis",
      "postman",
      "docker",
    ],
    overview: [
      "At Connie AI, I work on the product and platform layer that lets human teams and AI agents operate on the same CRM data safely.",
      "My work spans end-to-end delivery of Connie CRM, the data-integrity model behind human and agent writes, a configurable analytics engine, and the OAuth-based onboarding that connects custom MCP tool servers to Connie's agents.",
    ],
    engineeringDecisions: [
      {
        title: "One write path for humans and agents",
        detail:
          "Shared database functions unify record updates coming from people and AI agents. Every write goes through the same permission checks and records who requested the change.",
      },
      {
        title: "On-demand analytics over indexed data",
        detail:
          "Replaced scheduled rollups and database triggers with on-demand queries over indexed data, cutting mean execution time of the busiest production analytics query by roughly 87%.",
      },
      {
        title: "Dynamic KPI computation engine",
        detail:
          "Independently configurable numerator and denominator expressions, timezone-aware aggregations, and safeguards against missing data and division-by-zero keep percentage-based KPIs reliable.",
      },
      {
        title: "Scalable CRM data architecture on PostgreSQL JSONB",
        detail:
          "18 configurable field types, atomic field-level updates, and a virtualized React data grid keep the CRM flexible without sacrificing performance.",
      },
      {
        title: "OAuth lifecycle handled inside onboarding",
        detail:
          "MCP Connect implements OAuth discovery, dynamic client registration, and encrypted token storage, and automatically recovers when a token expires mid tool call.",
      },
      {
        title: "Permission-aware AI tool calling",
        detail:
          "Sam AI and custom agents can manipulate CRM records, configure views, and manage granular access through natural language while authorization boundaries are enforced.",
      },
    ],
    relatedProjects: ["connie-crm", "mcp-connect"],
  },
  {
    slug: "marqait",
    company: "MARQAIT",
    mark: "M",
    logo: "/images/companies/marqait.png",
    role: "Software Development Engineer",
    start: "2025-05",
    end: "2025-12",
    display: "May 2025 – December 2025",
    location: "Bengaluru, India",
    current: false,
    summary:
      "Worked on an AI-powered marketing automation platform, building intelligent agents, creative tools, and scalable full-stack applications.",
    responsibilities: [
      "AI Marketing Agents: Engineered multi-agent AI workflows using CrewAI, OpenAI, and Claude for marketing strategy, campaign planning, and content generation.",
      "BrandBook Generator: Developed AI-powered brandbook creation workflows to automate brand identity and marketing guideline generation.",
      "Strategy Agent: Built AI-driven marketing strategy tools that generate actionable recommendations and campaign strategies.",
      "Social Creator: Developed AI-powered social media content and creative generation tools.",
      "Creative Editor: Built an OCR-powered image editor supporting prompt-based and manual editing, automating image-to-design workflows.",
      "Performance Optimization: Redesigned the frontend architecture, reducing initial payload size by 96% (10.4 MB to 484 KB) and achieving 2.4x faster Time to Interactive.",
      "SEO Optimization: Improved Lighthouse SEO score by 22 points through rendering and frontend architecture improvements.",
      "Design System: Established reusable UI components using Storybook, Tailwind CSS, and Chromatic CI, supporting 50+ modules across 4 teams.",
      "Full-Stack Integration: Integrated AI pipelines with backend APIs and interactive frontend experiences.",
      "PDF Export: Implemented PDF generation and export functionality for marketing documents.",
    ],
    achievements: [
      "Reduced initial payload size by 96% (10.4 MB to 484 KB) and achieved 2.4x faster Time to Interactive.",
      "Improved Lighthouse SEO score by 22 points through rendering and frontend architecture improvements.",
      "Established a reusable design system with Storybook, Tailwind CSS and Chromatic CI supporting 50+ modules across 4 teams.",
      "Shipped AI marketing agents, brandbook generator, strategy agent, social creator and an OCR-powered creative editor.",
    ],
    tech: [
      "nextjs",
      "react",
      "typescript",
      "javascript",
      "python",
      "nodejs",
      "fastapi",
      "tailwindcss",
      "crewai",
      "openai",
      "claude",
      "storybook",
      "chromatic",
      "ocr",
      "rest-apis",
      "fabricjs",
    ],
    overview: [
      "At MARQAIT, I worked on an AI-powered marketing automation platform — multi-agent workflows for strategy, campaigns and content, plus creative tooling that turns images into editable designs.",
      "The role combined agentic AI with product engineering: a reusable design system, a redesigned frontend architecture with a 96% smaller initial payload, and PDF export for marketing documents.",
    ],
    engineeringDecisions: [
      {
        title: "Agent-orchestrated marketing workflows",
        detail:
          "Used CrewAI with OpenAI and Claude to power brandbook generation, marketing strategy recommendations, campaign planning and social content creation.",
      },
      {
        title: "Image-to-design automation with OCR",
        detail:
          "Built an OCR-powered creative editor supporting prompt-based and manual editing, replacing manual recreation of visual assets.",
      },
      {
        title: "Frontend architecture rebuilt for payload size",
        detail:
          "Redesigned the frontend architecture, cutting the initial payload from 10.4 MB to 484 KB (96% reduction) and making Time to Interactive 2.4x faster.",
      },
      {
        title: "Design system shared across teams",
        detail:
          "Established reusable UI components with Storybook, Tailwind CSS and Chromatic CI, adopted across 50+ modules by 4 teams.",
      },
    ],
    relatedProjects: ["marqait-automation"],
  },
  {
    slug: "growhut",
    company: "Growhut",
    mark: "G",
    logo: "/images/companies/growhut.png",
    role: "Software Development Engineer",
    start: "2024-10",
    end: "2025-05",
    display: "October 2024 – May 2025",
    location: "Gurugram, India",
    current: false,
    summary:
      "Worked on a virtual office platform enabling real-time communication, video meetings, messaging, and collaboration across web and desktop applications.",
    responsibilities: [
      "Virtual Office Platform: Developed a real-time virtual workspace supporting 500+ daily active users.",
      "Real-Time Communication: Implemented audio/video meetings, instant messaging, user presence, and room-based collaboration using WebRTC and WebSockets.",
      "JavaScript SDK: Built a reusable SDK for chat, meetings, presence, and room management using REST APIs and WebSocket connections.",
      "Desktop Application: Integrated the Next.js frontend with Electron.js and native system APIs, reducing desktop application latency by 15% and increasing daily active sessions by 20%.",
      "Rendering Optimization: Optimized component rendering and application state management, reducing rendering costs by 60%.",
      "Secure Authentication: Implemented JWT-based authentication for Real-Time WebSocket connections and APIs.",
      "Payment Integration: Integrated Stripe for secure, PCI-compliant payment processing over HTTPS.",
      "Application Reliability: Optimized media streams, state synchronization, and real-time communication, contributing to 99.98% application uptime.",
      "Reusable Architecture: Developed reusable frontend SDKs and React hooks for communication and collaboration features across internal teams.",
    ],
    achievements: [
      "Supported 500+ daily active users and contributed to 99.98% application uptime.",
      "Reduced desktop application latency by 15% and increased daily active sessions by 20%.",
      "Cut rendering costs by 60% through component rendering and state management optimization.",
      "Integrated Stripe for PCI-compliant payments and JWT authentication for real-time connections.",
    ],
    tech: [
      "nextjs",
      "react",
      "typescript",
      "javascript",
      "electron",
      "nodejs",
      "tailwindcss",
      "webrtc",
      "websocket",
      "socketio",
      "jwt",
      "stripe",
      "zustand",
      "rxjs",
      "rest-apis",
      "react-hooks",
    ],
    overview: [
      "At Growhut, I built a virtual office platform for real-time communication, video meetings, messaging and collaboration across web and desktop, serving 500+ daily active users.",
      "My work spanned real-time WebRTC/WebSocket infrastructure, a reusable JavaScript SDK, the Electron desktop app, secure JWT auth and Stripe payments, with a focus on rendering performance and reliability.",
    ],
    engineeringDecisions: [
      {
        title: "Real-time primitives packaged as an SDK",
        detail:
          "Chat, meetings, presence and room management were packaged as a reusable JavaScript SDK over REST and WebSocket connections, with reusable React hooks shared across internal teams.",
      },
      {
        title: "Desktop app via Electron + Next.js",
        detail:
          "Integrated the Next.js frontend with Electron.js and native system APIs, reducing desktop latency by 15% and increasing daily active sessions by 20%.",
      },
      {
        title: "Rendering and state optimization",
        detail:
          "Optimized component rendering and state management with Zustand and RxJS patterns, reducing rendering costs by 60%.",
      },
      {
        title: "Security, payments and reliability",
        detail:
          "Implemented JWT-based authentication for real-time connections and APIs, integrated Stripe for PCI-compliant payments, and tuned media/state sync for 99.98% uptime.",
      },
    ],
    relatedProjects: [],
  },
];

export const publishedExperiences = experiences;

export function getExperienceBySlug(slug: string) {
  return experiences.find((e) => e.slug === slug);
}

export function getExperienceSlugs() {
  return experiences.map((e) => e.slug);
}
