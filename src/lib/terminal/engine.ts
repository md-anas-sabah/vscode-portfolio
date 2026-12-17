/**
 * Safe, client-side virtual terminal interpreter.
 * No shell, no eval, no network execution — it only walks an in-memory
 * filesystem built from the site's centralized data files.
 */
import { siteConfig } from "@/config/site";
import { experiences } from "@/data/experiences";
import { publishedProjects } from "@/data/projects";
import { techCategories, technologies } from "@/data/technologies";
import { books } from "@/data/books";
import { favourites } from "@/data/favourites";
import { playlist } from "@/data/playlist";
import { achievements } from "@/data/achievements";
import { education } from "@/data/education";
import { formatMonthYear } from "@/lib/utils";

export type LineTone = "output" | "muted" | "accent" | "success" | "error";

export interface TerminalLine {
  tone: LineTone;
  text: string;
}

interface VFile {
  kind: "file";
  content: string;
}

interface VDir {
  kind: "dir";
  children: Record<string, VNode>;
}

type VNode = VFile | VDir;

function file(content: string): VFile {
  return { kind: "file", content };
}

function dir(children: Record<string, VNode>): VDir {
  return { kind: "dir", children };
}

function experienceFile(slug: string) {
  const exp = experiences.find((e) => e.slug === slug);
  if (!exp) return "";
  return [
    `${exp.company} — ${exp.role}`,
    `${exp.display} · ${exp.location}`,
    "",
    "Responsibilities",
    ...exp.responsibilities.map((r) => `  - ${r}`),
    "",
    "Selected achievements",
    ...exp.achievements.map((a) => `  - ${a}`),
    "",
    ...(exp.tech.length
      ? [`Technologies: ${exp.tech.map((t) => technologies[t]?.name ?? t).join(", ")}`, ""]
      : []),
    `Details: /work/${exp.slug}`,
  ].join("\n");
}

function projectFile(slug: string) {
  const project = publishedProjects.find((p) => p.slug === slug);
  if (!project) return "";
  const lines = [
    `${project.title} — ${project.category} · ${project.status}`,
    "",
    project.description,
    "",
    `Tech: ${project.tech.map((t) => technologies[t]?.name ?? t).join(", ")}`,
    ...(project.links.github ? [`GitHub: ${project.links.github}`] : []),
    ...(project.links.live ? [`Live: ${project.links.live}`] : []),
    "",
    "Highlights",
    ...project.highlights.map((h) => `  - ${h}`),
    "",
    `Case study: /projects/${project.slug}`,
  ];
  return lines.join("\n");
}

function buildFilesystem(): VDir {
  const about = [
    `${siteConfig.name} — ${siteConfig.role}`,
    `${siteConfig.location.label} · ${siteConfig.location.timezone}`,
    "",
    siteConfig.intro,
    "",
    "Currently",
    `  ${siteConfig.availability.detail}`,
    "",
    "Focus",
    "  Full-stack applications, AI-powered products, secure backend systems,",
    "  real-time communication platforms, and production performance.",
    "",
    "Links",
    `  GitHub:   ${siteConfig.github.url}`,
    `  LinkedIn: ${siteConfig.linkedin.url}`,
    `  DEV:      ${siteConfig.devto.url}`,
    `  About:    /about`,
  ].join("\n");

  const contact = [
    `${siteConfig.name} — Contact`,
    "",
    `Email:    ${siteConfig.email}`,
    `GitHub:   ${siteConfig.github.url}`,
    `LinkedIn: ${siteConfig.linkedin.url}`,
    `Blog:     ${siteConfig.devto.url}`,
    `Location: ${siteConfig.location.label} (${siteConfig.location.timezone})`,
    "",
    `Availability: ${siteConfig.availability.detail}`,
    "",
    "Prefer the form? Run `open contact` to jump to the contact section.",
  ].join("\n");

  const skills = [
    "Technical skills",
    "",
    ...techCategories.flatMap((cat) => [
      `${cat.label}`,
      `  ${cat.items.map((slug) => technologies[slug]?.name ?? slug).join(", ")}`,
      "",
    ]),
  ].join("\n");

  const resume = [
    "resume.pdf — binary PDF file",
    `Path: ${siteConfig.resume.url}`,
    "Run `open resume` or `resume` to view it in the portfolio,",
    "or use the Resume page's download button.",
  ].join("\n");

  const blogReadme = [
    "blog/",
    "",
    "Published articles live at /blog and are imported from DEV Community",
    `(${siteConfig.devto.url}) alongside local MDX notes.`,
    "Run `open blog` to browse them.",
  ].join("\n");

  const booksReadme = books.length
    ? [
        "books/",
        "",
        ...books.map((b) => `${b.title} — ${b.author} [${b.status}]`),
        "",
        "Run `open books` to view the bookshelf.",
      ].join("\n")
    : [
        "books/",
        "",
        "The bookshelf has not been configured yet.",
        "No books are listed until Anas adds his own reading list.",
        "Run `open books` to visit the page.",
      ].join("\n");

  const favouritesReadme = favourites.length
    ? [
        "favourites/",
        "",
        ...favourites.map((f) => `${f.title} (${f.year}) — ${f.kind}`),
        "",
        "Run `open favourites` to view the collection.",
      ].join("\n")
    : [
        "favourites/",
        "",
        "No favourite movies or series have been configured yet.",
        "Run `open favourites` to visit the page.",
      ].join("\n");

  return dir({
    "about.txt": file(about),
    "contact.txt": file(contact),
    "skills.txt": file(skills),
    "resume.pdf": file(resume),
    experience: dir(
      Object.fromEntries(experiences.map((e) => [`${e.slug}.txt`, file(experienceFile(e.slug))])),
    ),
    projects: dir(
      Object.fromEntries(publishedProjects.map((p) => [`${p.slug}.txt`, file(projectFile(p.slug))])),
    ),
    blog: dir({ "README.txt": file(blogReadme) }),
    books: dir({ "README.txt": file(booksReadme) }),
    favourites: dir({ "README.txt": file(favouritesReadme) }),
  });
}

export const virtualFs = buildFilesystem();

export const COMMANDS = [
  { name: "help", usage: "help", description: "List available commands" },
  { name: "whoami", usage: "whoami", description: "Display Anas's introduction" },
  { name: "pwd", usage: "pwd", description: "Print the current virtual directory" },
  { name: "ls", usage: "ls [path]", description: "List files and directories" },
  { name: "cd", usage: "cd [path]", description: "Change virtual directory" },
  { name: "cat", usage: "cat <file>", description: "Display a virtual file" },
  { name: "open", usage: "open <page>", description: "Navigate to a portfolio page" },
  { name: "clear", usage: "clear", description: "Clear the terminal (Ctrl+L)" },
  { name: "exit", usage: "exit", description: "Close the terminal (Esc)" },
  { name: "skills", usage: "skills", description: "Show the tech stack" },
  { name: "experience", usage: "experience", description: "List work experience" },
  { name: "projects", usage: "projects", description: "List published projects" },
  { name: "contact", usage: "contact", description: "Show contact details" },
  { name: "github", usage: "github", description: "Show GitHub profile details" },
  { name: "resume", usage: "resume", description: "Open the resume page" },
  { name: "theme", usage: "theme [light|dark|system]", description: "Change the site theme" },
] as const;

const COMMAND_NAMES = COMMANDS.map((c) => c.name);

const OPEN_ROUTES: Record<string, string> = {
  home: "/",
  about: "/about",
  work: "/work",
  experience: "/work",
  resume: "/resume",
  projects: "/projects",
  blog: "/blog",
  guestbook: "/guestbook",
  books: "/books",
  favourites: "/favourites",
  favourites_page: "/favourites",
  contact: "/#contact",
  ...Object.fromEntries(experiences.map((e) => [e.slug, `/work/${e.slug}`])),
  ...Object.fromEntries(publishedProjects.map((p) => [p.slug, `/projects/${p.slug}`])),
};

const EXTERNAL_TARGETS: Record<string, string> = {
  github: siteConfig.github.url,
  linkedin: siteConfig.linkedin.url,
  devto: siteConfig.devto.url,
  dev: siteConfig.devto.url,
  email: `mailto:${siteConfig.email}`,
  mail: `mailto:${siteConfig.email}`,
  playlist: playlist.externalUrl ?? "",
  music: playlist.externalUrl ?? "",
};

export function promptPath(cwd: string[]) {
  return cwd.length === 0 ? "~" : `~/${cwd.join("/")}`;
}

export function absolutePath(cwd: string[]) {
  return `/${cwd.join("/")}`;
}

export function resolvePath(input: string, cwd: string[]): string[] {
  let raw = input.trim();
  if (raw === "" || raw === "~") return [];
  if (raw.startsWith("~/")) raw = raw.slice(2);
  else if (raw.startsWith("~")) raw = raw.slice(1);

  const base = raw.startsWith("/") ? [] : [...cwd];
  for (const part of raw.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      base.pop();
      continue;
    }
    base.push(part);
  }
  return base;
}

function getNode(parts: string[]): VNode | null {
  let node: VNode = virtualFs;
  for (const part of parts) {
    if (node.kind !== "dir" || !(part in node.children)) return null;
    node = node.children[part]!;
  }
  return node;
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(input))) {
    tokens.push(match[1] ?? match[2] ?? match[3] ?? "");
  }
  return tokens;
}

export interface ExecResult {
  output: TerminalLine[];
  cwd?: string[];
  clear?: boolean;
  exit?: boolean;
  navigate?: string;
  external?: string;
  theme?: "light" | "dark" | "system";
}

const out = (text: string, tone: LineTone = "output"): TerminalLine => ({ text, tone });
const lines = (text: string, tone: LineTone = "output") =>
  text.split("\n").map((l) => out(l, tone));

function longestCommonPrefix(values: string[]): string {
  if (values.length === 0) return "";
  let prefix = values[0] ?? "";
  for (const v of values) {
    while (!v.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

/**
 * Tab completion. Returns the new input value and, when there are multiple
 * matches, the list of options to print under the prompt.
 */
export function completeInput(input: string, cwd: string[]): { value: string; options: string[] } {
  const hasTrailingSpace = /\s$/.test(input);
  const tokens = input.trimStart().split(/\s+/).filter(Boolean);
  const endsWithSpace = hasTrailingSpace || input.length === 0;

  // Completing the command name
  if (tokens.length === 0 || (tokens.length === 1 && !endsWithSpace)) {
    const partial = tokens[0] ?? "";
    const matches = COMMAND_NAMES.filter((c) => c.startsWith(partial));
    if (matches.length === 0) return { value: input, options: [] };
    if (matches.length === 1) return { value: `${matches[0]} `, options: [] };
    return { value: longestCommonPrefix(matches), options: matches };
  }

  const command = tokens[0] ?? "";
  const partial = endsWithSpace ? "" : (tokens[tokens.length - 1] ?? "");
  const tokenStart = endsWithSpace
    ? input.length
    : input.length - partial.length;
  const prefixText = input.slice(0, tokenStart);
  let candidates: string[] = [];

  if (command === "theme") {
    candidates = ["light", "dark", "system"].filter((t) => t.startsWith(partial));
  } else if (["cd", "ls", "cat", "open"].includes(command)) {
    if (command === "open") {
      const targets = [...Object.keys(OPEN_ROUTES), ...Object.keys(EXTERNAL_TARGETS)];
      candidates = targets.filter((t) => t.startsWith(partial)).sort();
    } else {
      const slash = partial.lastIndexOf("/");
      const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : "";
      const base = slash >= 0 ? partial.slice(slash + 1) : partial;
      const baseParts = dirPart
        ? resolvePath(dirPart, command === "cd" ? cwd : cwd)
        : [...cwd];
      const node = getNode(baseParts);
      if (node?.kind === "dir") {
        candidates = Object.keys(node.children)
          .filter((name) => name.startsWith(base))
          .map((name) => {
            const child = node.children[name]!;
            return child.kind === "dir" ? `${name}/` : name;
          })
          .sort();
      }
      if (candidates.length > 0) {
        if (candidates.length === 1) {
          const only = candidates[0]!;
          return { value: `${prefixText}${dirPart}${only}${only.endsWith("/") ? "" : " "}`, options: [] };
        }
        return {
          value: `${prefixText}${dirPart}${longestCommonPrefix(candidates)}`,
          options: candidates,
        };
      }
      return { value: input, options: [] };
    }
  }

  if (candidates.length === 0) return { value: input, options: [] };
  if (candidates.length === 1) {
    return { value: `${prefixText}${candidates[0]} `, options: [] };
  }
  return { value: `${prefixText}${longestCommonPrefix(candidates)}`, options: candidates };
}

export function executeCommand(raw: string, cwd: string[]): ExecResult {
  const input = raw.trim();
  if (!input) return { output: [] };

  const [cmd = "", ...args] = tokenize(input);
  const arg = args[0] ?? "";

  switch (cmd) {
    case "help":
      return {
        output: [
          out("Available commands", "accent"),
          ...COMMANDS.map((c) => out(`  ${c.usage.padEnd(26)} ${c.description}`)),
          out(""),
          out("Tips: Tab completes commands and paths · ↑/↓ history · Ctrl+L clears · Esc closes", "muted"),
        ],
      };

    case "whoami":
      return {
        output: [
          out(`${siteConfig.name} — ${siteConfig.role}`, "accent"),
          out(`${siteConfig.location.label} · ${siteConfig.location.timezone}`),
          out(""),
          ...lines(siteConfig.intro),
          out(""),
          out(`Open to: ${siteConfig.availability.detail}`),
        ],
      };

    case "pwd":
      return { output: [out(absolutePath(cwd))] };

    case "ls": {
      const target = arg ? resolvePath(arg, cwd) : cwd;
      const node = getNode(target);
      if (!node) {
        return { output: [out(`ls: cannot access '${arg}': No such file or directory`, "error")] };
      }
      if (node.kind === "file") {
        return { output: [out(target[target.length - 1] ?? "")] };
      }
      const names = Object.keys(node.children).sort((a, b) => {
        const ad = node.children[a]!.kind === "dir";
        const bd = node.children[b]!.kind === "dir";
        if (ad !== bd) return ad ? -1 : 1;
        return a.localeCompare(b);
      });
      if (names.length === 0) return { output: [out("(empty)", "muted")] };
      return {
        output: [
          out(
            names
              .map((n) => (node.children[n]!.kind === "dir" ? `${n}/` : n))
              .join("   "),
          ),
        ],
      };
    }

    case "cd": {
      if (!arg || arg === "~") return { output: [], cwd: [] };
      const target = resolvePath(arg, cwd);
      const node = getNode(target);
      if (!node) {
        return { output: [out(`cd: no such file or directory: ${arg}`, "error")] };
      }
      if (node.kind !== "dir") {
        return { output: [out(`cd: not a directory: ${arg}`, "error")] };
      }
      return { output: [], cwd: target };
    }

    case "cat": {
      if (!arg) return { output: [out("cat: missing file operand. Usage: cat <file>", "error")] };
      const target = resolvePath(arg, cwd);
      const node = getNode(target);
      if (!node) {
        return { output: [out(`cat: ${arg}: No such file or directory`, "error")] };
      }
      if (node.kind === "dir") {
        return { output: [out(`cat: ${arg}: Is a directory`, "error")] };
      }
      return { output: lines(node.content) };
    }

    case "open": {
      if (!arg) {
        return {
          output: [
            out("open: missing page name", "error"),
            out("Try: open about · open work · open projects · open blog · open resume", "muted"),
          ],
        };
      }
      const key = arg.toLowerCase().replace(/^\/+/, "").replace(/\.(txt|pdf)$/, "");
      if (key in OPEN_ROUTES) {
        const route = OPEN_ROUTES[key]!;
        return { output: [out(`Opening ${route} …`, "success")], navigate: route };
      }
      if (key in EXTERNAL_TARGETS) {
        const url = EXTERNAL_TARGETS[key];
        if (!url) {
          return {
            output: [
              out("open: no external playlist is configured yet.", "error"),
              out("Add externalUrl in src/data/playlist.ts to enable it.", "muted"),
            ],
          };
        }
        return { output: [out(`Opening ${url} …`, "success")], external: url };
      }
      return {
        output: [
          out(`open: don't know how to open '${arg}'.`, "error"),
          out("Try: open about · open work · open projects · open blog · open books · open favourite", "muted"),
        ],
      };
    }

    case "clear":
    case "cls":
      return { output: [], clear: true };

    case "exit":
    case "quit":
      return { output: [out("Closing terminal…", "muted")], exit: true };

    case "skills":
      return {
        output: [
          out("Tech stack", "accent"),
          ...techCategories.flatMap((cat) => [
            out(""),
            out(cat.label, "muted"),
            out(`  ${cat.items.map((slug) => technologies[slug]?.name ?? slug).join(", ")}`),
          ]),
        ],
      };

    case "experience": {
      const expLines = experiences.flatMap((e) => [
        out(`${e.company} — ${e.role}`, "accent"),
        out(`  ${e.display} · ${e.location}`),
        out(`  cat experience/${e.slug}.txt   ·   open ${e.slug}`, "muted"),
        out(""),
      ]);
      return {
        output: [out("Work experience", "accent"), out(""), ...expLines],
      };
    }

    case "projects": {
      const projLines = publishedProjects.flatMap((p) => [
        out(`${p.title} — ${p.status}`, "accent"),
        out(`  ${p.description}`),
        out(`  cat projects/${p.slug}.txt   ·   open ${p.slug}`, "muted"),
        out(""),
      ]);
      return {
        output: [out("Published projects", "accent"), out(""), ...projLines],
      };
    }

    case "contact":
      return { output: lines(getNode(["contact.txt"])!.kind === "file" ? (getNode(["contact.txt"]) as VFile).content : "") };

    case "github":
      return {
        output: [
          out(`GitHub: ${siteConfig.github.url}`, "accent"),
          out(`Username: @${siteConfig.github.username}`),
          out("Contribution activity on the homepage is pulled from the GitHub GraphQL API."),
        ],
      };

    case "resume":
      return {
        output: [
          out("Opening resume …", "success"),
          out(`PDF: ${siteConfig.resume.url}`, "muted"),
        ],
        navigate: "/resume",
      };

    case "theme": {
      const choice = arg.toLowerCase();
      if (!choice) {
        return {
          output: [out("Usage: theme light | dark | system", "muted")],
        };
      }
      if (choice !== "light" && choice !== "dark" && choice !== "system") {
        return { output: [out(`theme: unknown theme '${arg}'. Use light, dark or system.`, "error")] };
      }
      return {
        output: [out(`Theme set to ${choice}.`, "success")],
        theme: choice,
      };
    }

    case "achievements":
      return {
        output: [
          out("Achievements & recognition", "accent"),
          ...achievements.flatMap((a) => [out(`  • ${a.title}`), out(`    ${a.detail}`, "muted")]),
          out(""),
          out(`Education: ${education.degree} in ${education.field}, ${education.institution} (${education.display})`, "muted"),
        ],
      };

    case "date":
      return {
        output: [
          out(
            new Intl.DateTimeFormat("en-IN", {
              dateStyle: "full",
              timeStyle: "medium",
              timeZone: siteConfig.location.timezone,
            }).format(new Date()),
          ),
          out(`Timezone: ${siteConfig.location.timezone}`, "muted"),
        ],
      };

    default:
      return {
        output: [
          out(`anas: command not found: ${cmd}`, "error"),
          out("Type 'help' to see the available commands.", "muted"),
        ],
      };
  }
}

export function buildWelcome(): TerminalLine[] {
  return [
    out("Welcome to Anas's portfolio.", "accent"),
    out("Type 'help' to explore."),
  ];
}

export const EXPERIENCE_START_LABELS = experiences.map((e) => ({
  company: e.company,
  start: formatMonthYear(e.start),
}));
