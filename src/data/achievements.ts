import type { Achievement } from "@/types";

/** Sourced from the supplied resume. */
export const achievements: Achievement[] = [
  {
    icon: "trophy",
    title: "4th place — Namma Yatri Open Mobility Challenge",
    detail:
      "Placed fourth while competing against 1,000+ teams with a mobility solution that showcased problem-solving at scale.",
  },
  {
    icon: "package",
    title: "Open-source npm package with TypeScript support",
    detail:
      "Published an open-source npm package adopted by developers worldwide, contributing production-ready TypeScript tooling to the JavaScript ecosystem.",
    href: "https://www.npmjs.com/package/@md-anas-sabah/async-task-runner",
    linkLabel: "Open package on npm",
    command: "npm i",
    packageName: "@md-anas-sabah/async-task-runner",
  },
  {
    icon: "pen",
    title: "Technical writing read by 2,000+ engineers",
    detail:
      "Authored technical blogs read by 2,000+ engineers globally, sharing practical insights on scalable development.",
  },
];
