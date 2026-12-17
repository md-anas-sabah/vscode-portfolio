import type { TechCategory, Technology } from "@/types";

/**
 * Central technology metadata. Every icon on the site (tech stack,
 * experience cards, project cards, terminal `skills`) reads from here.
 * `monogram` is used only when Simple Icons has no official glyph.
 */
export const technologies: Record<string, Technology> = {
  // Languages
  javascript: { slug: "javascript", name: "JavaScript", category: "languages", href: "https://developer.mozilla.org/docs/Web/JavaScript" },
  typescript: { slug: "typescript", name: "TypeScript", category: "languages", href: "https://www.typescriptlang.org/docs/" },
  python: { slug: "python", name: "Python", category: "languages", href: "https://docs.python.org/3/" },
  cpp: { slug: "cpp", name: "C++", category: "languages", href: "https://en.cppreference.com/w/cpp" },
  sql: { slug: "sql", name: "SQL", category: "languages", href: "https://www.postgresql.org/docs/current/tutorial-sql.html", monogram: "SQ" },
  html: { slug: "html", name: "HTML", category: "languages", href: "https://developer.mozilla.org/docs/Web/HTML" },
  css: { slug: "css", name: "CSS", category: "languages", href: "https://developer.mozilla.org/docs/Web/CSS" },

  // Frontend
  react: { slug: "react", name: "React.js", category: "frontend", href: "https://react.dev" },
  nextjs: { slug: "nextjs", name: "Next.js", category: "frontend", href: "https://nextjs.org/docs" },
  "react-native": { slug: "react-native", name: "React Native", category: "frontend", href: "https://reactnative.dev", monogram: "RN" },
  electron: { slug: "electron", name: "Electron.js", category: "frontend", href: "https://www.electronjs.org/docs/latest" },
  angular: { slug: "angular", name: "Angular", category: "frontend", href: "https://angular.dev" },
  tailwindcss: { slug: "tailwindcss", name: "Tailwind CSS", category: "frontend", href: "https://tailwindcss.com/docs" },
  redux: { slug: "redux", name: "Redux", category: "frontend", href: "https://redux.js.org" },
  jotai: { slug: "jotai", name: "Jotai", category: "frontend", href: "https://jotai.org", monogram: "Jt" },
  rxjs: { slug: "rxjs", name: "RxJS", category: "frontend", href: "https://rxjs.dev", monogram: "Rx" },
  "web-components": { slug: "web-components", name: "Web Components", category: "frontend", href: "https://developer.mozilla.org/docs/Web/API/Web_components", monogram: "WC" },
  "tanstack-query": { slug: "tanstack-query", name: "TanStack Query", category: "frontend", href: "https://tanstack.com/query/latest" },
  "styled-components": { slug: "styled-components", name: "styled-components", category: "frontend", href: "https://styled-components.com/docs" },
  recharts: { slug: "recharts", name: "Recharts", category: "frontend", href: "https://recharts.org/en-US/guide", monogram: "Rc" },
  "react-router": { slug: "react-router", name: "React Router", category: "frontend", href: "https://reactrouter.com" },
  "react-hook-form": { slug: "react-hook-form", name: "React Hook Form", category: "frontend", href: "https://react-hook-form.com/docs" },
  "context-api": { slug: "context-api", name: "Context API", category: "frontend", href: "https://react.dev/learn/passing-data-deeply-with-context", monogram: "CA" },
  leaflet: { slug: "leaflet", name: "Leaflet", category: "frontend", href: "https://leafletjs.com/reference.html" },
  fabricjs: { slug: "fabricjs", name: "Fabric.js", category: "frontend", href: "https://www.fabricjs.com/docs/" },
  zustand: { slug: "zustand", name: "Zustand", category: "frontend", href: "https://zustand.docs.pmnd.rs", monogram: "Zs" },
  "react-hooks": { slug: "react-hooks", name: "React Hooks", category: "frontend", href: "https://react.dev/reference/react/hooks" },

  // Backend
  nodejs: { slug: "nodejs", name: "Node.js", category: "backend", href: "https://nodejs.org/docs/latest/api/" },
  express: { slug: "express", name: "Express.js", category: "backend", href: "https://expressjs.com" },
  fastify: { slug: "fastify", name: "Fastify", category: "backend", href: "https://fastify.dev/docs/latest/" },
  fastapi: { slug: "fastapi", name: "FastAPI", category: "backend", href: "https://fastapi.tiangolo.com" },
  "rest-apis": { slug: "rest-apis", name: "REST APIs", category: "backend", href: "https://developer.mozilla.org/docs/Glossary/REST", monogram: "RS" },
  websocket: { slug: "websocket", name: "WebSockets", category: "backend", href: "https://developer.mozilla.org/docs/Web/API/WebSockets_API", monogram: "WS" },
  webrtc: { slug: "webrtc", name: "WebRTC", category: "backend", href: "https://webrtc.org/getting-started/overview" },
  socketio: { slug: "socketio", name: "Socket.IO", category: "backend", href: "https://socket.io/docs/v4/" },

  // Databases & ORM
  postgresql: { slug: "postgresql", name: "PostgreSQL", category: "data", href: "https://www.postgresql.org/docs/" },
  mongodb: { slug: "mongodb", name: "MongoDB", category: "data", href: "https://www.mongodb.com/docs/" },
  mysql: { slug: "mysql", name: "MySQL", category: "data", href: "https://dev.mysql.com/doc/" },
  redis: { slug: "redis", name: "Redis", category: "data", href: "https://redis.io/docs/latest/" },
  supabase: { slug: "supabase", name: "Supabase", category: "data", href: "https://supabase.com/docs" },
  firebase: { slug: "firebase", name: "Firebase", category: "data", href: "https://firebase.google.com/docs" },
  prisma: { slug: "prisma", name: "Prisma", category: "data", href: "https://www.prisma.io/docs" },
  drizzle: { slug: "drizzle", name: "Drizzle ORM", category: "data", href: "https://orm.drizzle.team/docs/overview", monogram: "Dz" },
  sequelize: { slug: "sequelize", name: "Sequelize", category: "data", href: "https://sequelize.org/docs/v6/" },
  strapi: { slug: "strapi", name: "Strapi", category: "data", href: "https://docs.strapi.io", monogram: "St" },

  // AI & Automation
  llms: { slug: "llms", name: "LLMs", category: "ai", href: "https://en.wikipedia.org/wiki/Large_language_model", monogram: "LM" },
  "ai-agents": { slug: "ai-agents", name: "AI Agents", category: "ai", href: "https://en.wikipedia.org/wiki/AI_agent", monogram: "AG" },
  mcp: { slug: "mcp", name: "MCP", category: "ai", href: "https://modelcontextprotocol.io" },
  crewai: { slug: "crewai", name: "CrewAI", category: "ai", href: "https://docs.crewai.com" },
  openai: { slug: "openai", name: "OpenAI API", category: "ai", href: "https://platform.openai.com/docs", monogram: "OA" },
  claude: { slug: "claude", name: "Claude API", category: "ai", href: "https://docs.anthropic.com" },
  rag: { slug: "rag", name: "RAG", category: "ai", href: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation", monogram: "RG" },
  "tool-calling": { slug: "tool-calling", name: "Tool Calling", category: "ai", href: "https://platform.openai.com/docs/guides/function-calling", monogram: "TC" },
  n8n: { slug: "n8n", name: "n8n", category: "ai", href: "https://docs.n8n.io" },
  ocr: { slug: "ocr", name: "OCR", category: "ai", href: "https://en.wikipedia.org/wiki/Optical_character_recognition", monogram: "OCR" },
  chatgpt: { slug: "chatgpt", name: "ChatGPT", category: "ai", href: "https://help.openai.com", monogram: "GPT" },

  // Authentication & Security
  oauth: { slug: "oauth", name: "OAuth 2.0", category: "auth", href: "https://oauth.net/2/", monogram: "O2" },
  oidc: { slug: "oidc", name: "OIDC", category: "auth", href: "https://openid.net/developers/how-connect-works/", monogram: "OI" },
  jwt: { slug: "jwt", name: "JWT", category: "auth", href: "https://jwt.io/introduction", monogram: "JWT" },
  pkce: { slug: "pkce", name: "PKCE", category: "auth", href: "https://oauth.net/2/pkce/", monogram: "PK" },
  sso: { slug: "sso", name: "SSO", category: "auth", href: "https://en.wikipedia.org/wiki/Single_sign-on", monogram: "SS" },
  rbac: { slug: "rbac", name: "RBAC", category: "auth", href: "https://en.wikipedia.org/wiki/Role-based_access_control", monogram: "RB" },

  // Cloud & DevOps
  aws: { slug: "aws", name: "AWS", category: "cloud", href: "https://docs.aws.amazon.com", monogram: "AW" },
  docker: { slug: "docker", name: "Docker", category: "cloud", href: "https://docs.docker.com" },
  git: { slug: "git", name: "Git", category: "cloud", href: "https://git-scm.com/docs" },
  github: { slug: "github", name: "GitHub", category: "cloud", href: "https://docs.github.com" },
  "ci-cd": { slug: "ci-cd", name: "CI/CD", category: "cloud", href: "https://docs.github.com/en/actions", monogram: "CI" },
  vite: { slug: "vite", name: "Vite", category: "cloud", href: "https://vite.dev/guide/" },
  webpack: { slug: "webpack", name: "Webpack", category: "cloud", href: "https://webpack.js.org/concepts/" },
  postman: { slug: "postman", name: "Postman", category: "cloud", href: "https://learning.postman.com/docs/" },
  vercel: { slug: "vercel", name: "Vercel", category: "cloud", href: "https://vercel.com/docs" },

  // Architecture
  "system-design": { slug: "system-design", name: "System Design", category: "architecture", href: "https://github.com/donnemartin/system-design-primer", monogram: "SD" },
  microservices: { slug: "microservices", name: "Microservices", category: "architecture", href: "https://microservices.io", monogram: "µS" },
  "real-time-systems": { slug: "real-time-systems", name: "Real-Time Systems", category: "architecture", href: "https://en.wikipedia.org/wiki/Real-time_computing", monogram: "RT" },
  "database-optimization": { slug: "database-optimization", name: "Database Optimization", category: "architecture", href: "https://www.postgresql.org/docs/current/performance-tips.html", monogram: "DB" },
  "api-design": { slug: "api-design", name: "API Design", category: "architecture", href: "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design", monogram: "AD" },

  // Developer tools (used in project case studies and experience cards)
  babel: { slug: "babel", name: "Babel", category: "tools", href: "https://babeljs.io/docs/" },
  vscode: { slug: "vscode", name: "VS Code", category: "tools", href: "https://code.visualstudio.com/docs", monogram: "VS" },
  "json-server": { slug: "json-server", name: "JSON Server", category: "tools", href: "https://github.com/typicode/json-server" },
  xcode: { slug: "xcode", name: "Xcode", category: "tools", href: "https://developer.apple.com/documentation/xcode" },
  figma: { slug: "figma", name: "Figma", category: "tools", href: "https://help.figma.com" },
  storybook: { slug: "storybook", name: "Storybook", category: "tools", href: "https://storybook.js.org/docs" },
  chromatic: { slug: "chromatic", name: "Chromatic", category: "tools", href: "https://www.chromatic.com/docs/" },
  stripe: { slug: "stripe", name: "Stripe", category: "tools", href: "https://docs.stripe.com" },
  playwright: { slug: "playwright", name: "Playwright", category: "tools", href: "https://playwright.dev/docs/intro", monogram: "PW" },
  jest: { slug: "jest", name: "Jest", category: "tools", href: "https://jestjs.io/docs/getting-started" },
};

export const techCategories: TechCategory[] = [
  {
    id: "languages",
    label: "Languages",
    items: ["javascript", "typescript", "python", "cpp", "sql", "html", "css"],
  },
  {
    id: "frontend",
    label: "Frontend",
    items: [
      "react",
      "nextjs",
      "react-native",
      "electron",
      "angular",
      "tailwindcss",
      "redux",
      "jotai",
      "rxjs",
    ],
  },
  {
    id: "backend",
    label: "Backend",
    items: [
      "nodejs",
      "express",
      "fastify",
      "fastapi",
      "rest-apis",
      "websocket",
      "webrtc",
      "socketio",
    ],
  },
  {
    id: "data",
    label: "Databases & ORM",
    items: [
      "postgresql",
      "mongodb",
      "mysql",
      "redis",
      "supabase",
      "firebase",
      "prisma",
      "drizzle",
      "sequelize",
    ],
  },
  {
    id: "ai",
    label: "AI & Automation",
    items: [
      "llms",
      "ai-agents",
      "mcp",
      "crewai",
      "openai",
      "claude",
      "rag",
      "tool-calling",
      "n8n",
    ],
  },
  {
    id: "auth",
    label: "Authentication & Security",
    items: ["oauth", "oidc", "jwt", "pkce", "sso", "rbac"],
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    items: ["aws", "docker", "git", "github", "ci-cd", "vite", "webpack", "postman"],
  },
  {
    id: "architecture",
    label: "Architecture",
    items: [
      "system-design",
      "microservices",
      "real-time-systems",
      "database-optimization",
      "api-design",
    ],
  },
];

export function getTechnology(slug: string): Technology | undefined {
  return technologies[slug];
}

export function resolveTechnologies(slugs: string[]): Technology[] {
  return slugs
    .map((slug) => technologies[slug])
    .filter((t): t is Technology => Boolean(t));
}
