/**
 * Rotating personal quotes.
 *
 * Only phrases taken verbatim from Anas's supplied introduction are
 * included by default. Replace or extend this list with his own words —
 * see MANUAL_SETUP.md.
 */
export interface Quote {
  text: string;
  attribution?: string;
}

export const quotes: Quote[] = [
  {
    text: "Taking complex features from initial architecture to production.",
    attribution: "Anas",
  },
  {
    text: "Building products that solve meaningful problems.",
    attribution: "Anas",
  },
];
