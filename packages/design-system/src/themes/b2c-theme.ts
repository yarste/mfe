/**
 * Design Tokens - B2C Storefront Theme Configuration
 */

import { colors } from '../tokens/colors';
import { typography } from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { breakpoints } from '../tokens/breakpoints';

export const b2cTheme = {
  name: 'b2c-storefront',
  tokens: {
    colors: {
      ...colors,
      primary: {
        light: 'oklch(0.52 0.19 142.5)',  // Vibrant Green
        dark: 'oklch(0.86 0.15 142.5)',   // Soft Mint Green
      },
      accent: {
        light: 'oklch(0.58 0.23 27.5)',   // Vibrant Orange
        dark: 'oklch(0.72 0.16 27.5)',    // Coral Glow
      },
    },
    typography,
    spacing,
    breakpoints,
  },
};
