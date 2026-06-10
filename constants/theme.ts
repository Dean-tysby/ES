export const Colors = {
  // Primary Navy Palette
  navy: {
    950: '#04101F',
    900: '#0A1628',
    850: '#0D1E35',
    800: '#0D2144',
    750: '#102648',
    700: '#132034',
    600: '#1A2F4A',
    500: '#1E3A5F',
    400: '#264D7A',
    300: '#3B6A9A',
  },

  // Text
  text: {
    primary: '#FFFFFF',
    secondary: '#8FA8C8',
    muted: '#4A6482',
    disabled: '#2D4A65',
  },

  // Accent Blue
  blue: {
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
  },

  // Status
  success: '#2DD4A0',
  warning: '#F59E0B',
  error: '#EF4444',
  panic: '#C53030',
  panicDark: '#7F1D1D',

  // Surface
  surface: '#0F1D2E',
  surfaceElevated: '#132034',
  surfaceCard: '#152339',
  border: '#1E3A5F',
  borderSubtle: '#162235',
} as const;

export const Typography = {
  fontFamily: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semiBold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  size: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 19,
    xl: 22,
    '2xl': 26,
    '3xl': 32,
    '4xl': 40,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
  },
} as const;

export const Spacing = {
  1: 8,
  2: 16,
  3: 24,
  4: 32,
  5: 40,
  6: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
