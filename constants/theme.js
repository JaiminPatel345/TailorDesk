const theme = {
  colors: {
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
  },
  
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
    md: 12, // Slightly more modern
    lg: 16,
    xl: 24,
    full: 9999,
  },
  
  fontSize: {
    xs: 12,
    sm: 13,
    md: 15, // Slightly smaller for professional density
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
};

export default theme;