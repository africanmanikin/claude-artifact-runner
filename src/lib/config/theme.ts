/**
 * Brand color palette for light and dark modes
 */
export const lightColors = {
  teal: "#136670",
  coral: "#E5856B",
  navy: "#0F3A64",
  cream: "#F2E8D5",
  text: "#262626",
  gold: "#E6B325"
} as const;

export const darkColors = {
  teal: "#4FD1C5",
  coral: "#FBB6B1",
  navy: "#A0AEC0",
  cream: "#0E1726",
  text: "#E2E8F0",
  gold: "#FBBF24"
} as const;

export type ColorPalette = typeof lightColors;
