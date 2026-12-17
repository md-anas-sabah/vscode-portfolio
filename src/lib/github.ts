import "server-only";

import { unstable_cache } from "next/cache";

export interface ContributionDay {
  date: string;
  count: number;
  weekday: number;
}

export interface ContributionWeek {
  days: ContributionDay[];
}

export type ContributionsResult =
  | {
      status: "ok";
      username: string;
      total: number;
      weeks: ContributionWeek[];
      from: string;
      to: string;
    }
  | { status: "unconfigured"; username: string }
  | { status: "error"; username: string; message: string };

interface GraphQLResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: {
            contributionDays: {
              date: string;
              contributionCount: number;
              weekday: number;
            }[];
          }[];
        };
      } | null;
    } | null;
  };
  errors?: { message: string }[];
}

const QUERY = `
  query Contributions($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
      }
    }
  }
`;

async function fetchGraphqlContributions(
  username: string,
  token: string,
): Promise<ContributionsResult> {
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "anas-portfolio",
      },
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        status: "error",
        username,
        message: `GitHub responded with ${response.status}`,
      };
    }

    const payload = (await response.json()) as GraphQLResponse;
    const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;

    if (payload.errors?.length || !calendar) {
      return {
        status: "error",
        username,
        message: payload.errors?.[0]?.message ?? "Contribution calendar unavailable",
      };
    }

    const weeks: ContributionWeek[] = calendar.weeks.map((week) => ({
      days: week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        weekday: day.weekday,
      })),
    }));

    const allDays = weeks.flatMap((w) => w.days);
    const from = allDays[0]?.date ?? "";
    const to = allDays[allDays.length - 1]?.date ?? "";

    return {
      status: "ok",
      username,
      total: calendar.totalContributions,
      weeks,
      from,
      to,
    };
  } catch (error) {
    return {
      status: "error",
      username,
      message:
        error instanceof Error ? error.message : "Unable to reach GitHub",
    };
  }
}

/**
 * Public fallback: GitHub renders the contribution calendar as static HTML on
 * the public profile contributions endpoint (no token needed). Parses the
 * real day cells + tooltip counts. Returns null if GitHub changes/block it.
 */
async function fetchPublicContributions(
  username: string,
): Promise<Extract<ContributionsResult, { status: "ok" }> | null> {
  try {
    const response = await fetch(
      `https://github.com/users/${encodeURIComponent(username)}/contributions`,
      {
        headers: {
          Accept: "text/html",
          "User-Agent": "Mozilla/5.0 (compatible; anas-portfolio)",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!response.ok) return null;

    const html = await response.text();

    const tips = new Map<string, string>();
    for (const match of html.matchAll(
      /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g,
    )) {
      tips.set(match[1]!, match[2]!.trim());
    }

    const byWeek = new Map<number, ContributionDay[]>();
    for (const match of html.matchAll(
      /<td\b[^>]*\bclass="ContributionCalendar-day"[^>]*>/g,
    )) {
      const tag = match[0];
      const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      if (!date || !id) continue;
      const parts = id.match(/contribution-day-component-(\d+)-(\d+)/);
      if (!parts) continue;
      const weekday = Number(parts[1]);
      const week = Number(parts[2]);
      if (weekday < 0 || weekday > 6) continue;

      const tip = tips.get(id) ?? "";
      const countMatch = tip.match(/(\d[\d,]*)\s+contributions?/i);
      const count = countMatch ? Number(countMatch[1]!.replace(/,/g, "")) : 0;

      const list = byWeek.get(week) ?? [];
      list.push({ date, count, weekday });
      byWeek.set(week, list);
    }

    if (byWeek.size === 0) return null;

    const weeks: ContributionWeek[] = [...byWeek.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, days]) => ({
        days: days.sort((a, b) => a.weekday - b.weekday),
      }));

    const allDays = weeks.flatMap((w) => w.days);
    if (allDays.length === 0) return null;

    const totalMatch = html.match(
      /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?/i,
    );
    const total = totalMatch
      ? Number(totalMatch[1]!.replace(/,/g, ""))
      : allDays.reduce((sum, day) => sum + day.count, 0);

    return {
      status: "ok",
      username,
      total,
      weeks,
      from: allDays[0]!.date,
      to: allDays[allDays.length - 1]!.date,
    };
  } catch {
    return null;
  }
}

async function fetchContributions(): Promise<ContributionsResult> {
  const username = process.env.GITHUB_USERNAME || "md-anas-sabah";
  const token = process.env.GITHUB_TOKEN;

  // Preferred path: authenticated GraphQL when a token is configured.
  if (token) {
    const graphql = await fetchGraphqlContributions(username, token);
    if (graphql.status === "ok") return graphql;
    const fallback = await fetchPublicContributions(username);
    return fallback ?? graphql;
  }

  // No token: use GitHub's public contribution calendar HTML.
  const fallback = await fetchPublicContributions(username);
  if (fallback) return fallback;

  return { status: "unconfigured", username };
}

/**
 * Server-only, cached GitHub contribution calendar.
 * Cached for one hour via Next's data cache; the token never leaves the server.
 */
export const getContributions = unstable_cache(fetchContributions, ["github-contributions"], {
  revalidate: 3600,
  tags: ["github-contributions"],
});
