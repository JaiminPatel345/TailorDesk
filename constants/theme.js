import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// Base theme from existing constants
const baseColors = {
  // Premium Palette (Royal Blue & Gold)
  primary: '#1E293B', // Slate 800 - Deep professional dark blue/grey
  primaryLight: '#334155',
  secondary: '#D4AF37', // Metallic Gold - Classic tailor accent
  secondaryLight: '#F5E6C8',
  
  // Backgrounds - Clean & Professional
  background: '#F8FAFC', // Slate 50 - Very clean, professional light grey
  surface: '#FFFFFF',
  surfaceLight: '#F1F5F9', // Slate 100
  
  // UI Elements
  border: '#E2E8F0', // Slate 200
  divider: '#CBD5E1', // Slate 300
  
  // Text - High Contrast
  text: '#0F172A', // Slate 900
  textSecondary: '#64748B', // Slate 500
  textLight: '#94A3B8', // Slate 400
  
  // Modern Gradient Status Colors
  statusNew: '#3B82F6', // Blue 500
  statusInProgress: '#F59E0B', // Amber 500
  statusCompleted: '#10B981', // Emerald 500
  statusDelivered: '#6366F1', // Indigo 500
  
  // Feedback
  error: '#EF4444',
  errorLight: '#FEE2E2',
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#3B82F6',
  infoLight: '#DBEAFE',
  
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  
  // Shadow Colors (for elevation)
  shadow: '#64748B',
  shadowDark: '#1E293B',
};

// React Native Paper Light Theme
export const paperLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: baseColors.primary,
    primaryContainer: baseColors.primaryLight,
    secondary: baseColors.secondary,
    secondaryContainer: baseColors.secondaryLight,
    background: baseColors.background,
    surface: baseColors.surface,
    surfaceVariant: baseColors.surfaceLight,
    surfaceDisabled: baseColors.border,
    error: baseColors.error,
    errorContainer: baseColors.errorLight,
    onPrimary: baseColors.white,
    onSecondary: baseColors.text,
    onBackground: baseColors.text,
    onSurface: baseColors.text,
    onSurfaceVariant: baseColors.textSecondary,
    onError: baseColors.white,
    outline: baseColors.border,
    outlineVariant: baseColors.divider,
    inverseSurface: baseColors.text,
    inverseOnSurface: baseColors.white,
    inversePrimary: baseColors.primaryLight,
    shadow: baseColors.shadow,
    scrim: 'rgba(0, 0, 0, 0.5)',
    backdrop: 'rgba(0, 0, 0, 0.4)',
    elevation: {
      level0: 'transparent',
      level1: baseColors.surface,
      level2: baseColors.surfaceLight,
      level3: '#FAFAFA',
      level4: '#F5F5F5',
      level5: '#F0F0F0',
    },
  },
  roundness: 12,
};

// React Native Paper Dark Theme
export const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#60A5FA', // Blue 400
    primaryContainer: '#1E40AF', // Blue 800
    secondary: '#F59E0B', // Amber 500
    secondaryContainer: '#78350F', // Amber 900
    background: '#0F172A', // Slate 900
    surface: '#1E293B', // Slate 800
    surfaceVariant: '#334155', // Slate 700
    surfaceDisabled: '#475569', // Slate 600
    error: '#F87171', // Red 400
    errorContainer: '#7F1D1D', // Red 900
    onPrimary: '#000000',
    onSecondary: '#000000',
    onBackground: '#F1F5F9', // Slate 100
    onSurface: '#F1F5F9',
    onSurfaceVariant: '#CBD5E1', // Slate 300
    onError: '#000000',
    outline: '#475569', // Slate 600
    outlineVariant: '#334155', // Slate 700
    inverseSurface: '#F1F5F9',
    inverseOnSurface: '#0F172A',
    inversePrimary: '#1E40AF',
    shadow: '#000000',
    scrim: 'rgba(0, 0, 0, 0.7)',
    backdrop: 'rgba(0, 0, 0, 0.6)',
    elevation: {
      level0: 'transparent',
      level1: '#1E293B',
      level2: '#334155',
      level3: '#475569',
      level4: '#64748B',
      level5: '#94A3B8',
    },
  },
  roundness: 12,
};

// Custom theme extending base with Paper
const theme = {
  colors: baseColors,
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  
  fontSize: {
    xs: 12,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    xxxl: 34,
  },
  
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  shadows: {
    sm: {
      shadowColor: '#64748B',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#64748B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    lg: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 10,
    },
  },
  
  // Paper theme integration
  paper: paperLightTheme,
  paperDark: paperDarkTheme,
};

export default theme;