/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "primary": "#0b6a39",
      "primaryForeground": "#ffffff",
      "secondary": "#f5b400",
      "secondaryForeground": "#1f2937",
      "accent": "#16a249",
      "accentForeground": "#ffffff",
      "background": "#ffffff",
      "foreground": "#1f2937",
      "card": "#ffffff",
      "cardForeground": "#1f2937",
      "popover": "#ffffff",
      "popoverForeground": "#1f2937",
      "muted": "#f8fafc",
      "mutedForeground": "#65758b",
      "destructive": "#ef4343",
      "destructiveForeground": "#ffffff",
      "border": "#e1e7ef",
      "input": "#e1e7ef",
      "ring": "#0b6a39",
      "chart1": "#0b6a39",
      "chart2": "#d7521d",
      "chart3": "#f5b400",
      "chart4": "#16a249",
      "chart5": "#65758b",
      "sidebar": "#f8fafc",
      "sidebarForeground": "#1f2937",
      "sidebarBorder": "#e1e7ef",
      "sidebarPrimary": "#0b6a39",
      "sidebarPrimaryForeground": "#ffffff",
      "sidebarAccent": "#f8fafc",
      "sidebarAccentForeground": "#1f2937",
      "sidebarRing": "#0b6a39"
    },
    "dark": {
      "primary": "#77d4a2",
      "primaryForeground": "#10251a",
      "secondary": "#f5b400",
      "secondaryForeground": "#1f2937",
      "accent": "#77d4a2",
      "accentForeground": "#10251a",
      "background": "#101b15",
      "foreground": "#f0f6f2",
      "card": "#19271e",
      "cardForeground": "#f0f6f2",
      "popover": "#19271e",
      "popoverForeground": "#f0f6f2",
      "muted": "#233329",
      "mutedForeground": "#b0c2b7",
      "destructive": "#fca5a5",
      "destructiveForeground": "#450a0a",
      "border": "#3d5144",
      "input": "#3d5144",
      "ring": "#77d4a2",
      "chart1": "#77d4a2",
      "chart2": "#f29971",
      "chart3": "#f5b400",
      "chart4": "#a5cfa0",
      "chart5": "#b0c2b7",
      "sidebar": "#19271e",
      "sidebarForeground": "#f0f6f2",
      "sidebarBorder": "#3d5144",
      "sidebarPrimary": "#77d4a2",
      "sidebarPrimaryForeground": "#10251a",
      "sidebarAccent": "#233329",
      "sidebarAccentForeground": "#f0f6f2",
      "sidebarRing": "#77d4a2"
    }
  },
  "fontFamily": {
    "sans": [
      "Inter",
      "sans-serif"
    ],
    "serif": [
      "Georgia",
      "serif"
    ],
    "mono": [
      "ui-monospace",
      "SFMono-Regular",
      "Menlo",
      "monospace"
    ],
    "heading": [
      "Plus Jakarta Sans",
      "sans-serif"
    ]
  },
  "radius": "1.25rem",
  "spacing": "0.25rem",
  "source": {
    "brand": "#d7521d"
  }
} as const;

export type Tokens = typeof tokens;
export default tokens;
