export interface Banner {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

/**
 * Rotating cover banners. `terminal-workspace.jpg` is Anas's own supplied
 * asset; the three SVG scenes are original illustrations drawn for this site.
 */
export const banners: Banner[] = [
  {
    id: "workspace",
    src: "/banners/terminal-workspace.jpg",
    alt: "Dark workspace at night with a terminal prompt, desk lamp, coffee mug and a city skyline",
    caption: "After hours, in the editor.",
  },
  {
    id: "ridge",
    src: "/banners/ridge.svg",
    alt: "Original illustration of layered mountain ridges under a dusk sky with a teal sun",
    caption: "Long horizons, clear signal.",
  },
  {
    id: "blueprint",
    src: "/banners/blueprint.svg",
    alt: "Original technical illustration of a system blueprint with grid lines, modules and measurements",
    caption: "Architecture before code.",
  },
  {
    id: "lattice",
    src: "/banners/lattice.svg",
    alt: "Original abstract illustration of an engineering lattice with connected nodes and teal traces",
    caption: "Small pieces, composed well.",
  },
];

export const bannerRotationMs = 6500;
