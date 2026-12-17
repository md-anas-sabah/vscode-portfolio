export interface Banner {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

/**
 * Rotating cover banners. `terminal-workspace.jpg` is Anas's own supplied
 * asset; the other scenes are removed — only the workspace banner remains.
 */
export const banners: Banner[] = [
  {
    id: "workspace",
    src: "/banners/terminal-workspace.jpg",
    alt: "Dark workspace at night with a terminal prompt, desk lamp, coffee mug and a city skyline",
    caption: "After hours, in the editor.",
  },
];

export const bannerRotationMs = 6500;