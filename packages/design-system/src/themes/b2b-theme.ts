/**
 * Design Tokens - B2B Theme Configuration
 */

import { colors } from '../tokens/colors';
import { typography } from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { breakpoints } from '../tokens/breakpoints';

export const b2bTheme = {
  name: 'b2b-portal',
  tokens: {
    colors: {
      ...colors,
      primary: {
        light: 'oklch(0.205 0 0)', // Deep slate
        dark: 'oklch(0.985 0 0)',  // Crisp white
      },
      accent: {
        light: 'oklch(0.488 0.243 264.376)', // Premium Indigo
        dark: 'oklch(0.696 0.17 162.48)',   // Indigo Glow
      },
    },
    typography,
    spacing,
    breakpoints,
  },
};
