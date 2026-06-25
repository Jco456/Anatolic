export interface ColorPalette {
  cream: string;
  creamDark: string;
  ink: string;
  inkMuted: string;
  inkLight: string;
  clay: string;
  clayLight: string;
  clayGlow: string;
  white: string;
  success: string;
  successLight: string;
  warning: string;
  error: string;
  glass: string;
  glassBorder: string;
  tabBar: string;
  overlay: string;
}

export const lightColors: ColorPalette = {
  cream: '#F0EEE6',
  creamDark: '#E8E5DC',
  ink: '#1A1915',
  inkMuted: '#6B6860',
  inkLight: '#9C9890',
  clay: '#DA7756',
  clayLight: '#E8956F',
  clayGlow: 'rgba(218, 119, 86, 0.35)',
  white: '#FFFFFF',
  success: '#4A9B6E',
  successLight: 'rgba(74, 155, 110, 0.15)',
  warning: '#D4A843',
  error: '#C45C4A',
  glass: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(26, 25, 21, 0.08)',
  tabBar: 'rgba(240, 238, 230, 0.95)',
  overlay: 'rgba(26, 25, 21, 0.4)',
};

export const darkColors: ColorPalette = {
  cream: '#121110',
  creamDark: '#1A1917',
  ink: '#F0EEE6',
  inkMuted: '#A8A49C',
  inkLight: '#7A7670',
  clay: '#E8956F',
  clayLight: '#F0A882',
  clayGlow: 'rgba(232, 149, 111, 0.45)',
  white: '#1E1D1A',
  success: '#5CB87E',
  successLight: 'rgba(92, 184, 126, 0.18)',
  warning: '#E0B85A',
  error: '#E07060',
  glass: 'rgba(30, 29, 26, 0.85)',
  glassBorder: 'rgba(240, 238, 230, 0.1)',
  tabBar: 'rgba(18, 17, 16, 0.96)',
  overlay: 'rgba(0, 0, 0, 0.55)',
};

/** @deprecated use lightColors or palettes.light */
export const colors = lightColors;

export const palettes = {
  light: lightColors,
  dark: darkColors,
} as const;

export type ColorScheme = keyof typeof palettes;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  display: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 32,
    lineHeight: 40,
  },
  h1: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 28,
    lineHeight: 36,
  },
  h2: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 22,
    lineHeight: 28,
  },
  h3: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: 'HankenGrotesk_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: 'HankenGrotesk_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  bodyBold: {
    fontFamily: 'HankenGrotesk_700Bold',
    fontSize: 16,
    lineHeight: 24,
  },
  caption: {
    fontFamily: 'HankenGrotesk_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: 'HankenGrotesk_700Bold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
  },
} as const;

export function createShadows(palette: ColorPalette) {
  return {
    sm: {
      shadowColor: palette.ink,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    md: {
      shadowColor: palette.ink,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 4,
    },
    glow: {
      shadowColor: palette.clay,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 20,
      elevation: 8,
    },
  } as const;
}

export const shadows = createShadows(lightColors);

export function buildTheme(scheme: ColorScheme) {
  const palette = palettes[scheme];
  return {
    colors: palette,
    spacing,
    radii,
    typography,
    shadows: createShadows(palette),
    scheme,
  };
}

export const theme = buildTheme('light');
export type Theme = ReturnType<typeof buildTheme>;

export type ThemeMode = 'system' | ColorScheme;
