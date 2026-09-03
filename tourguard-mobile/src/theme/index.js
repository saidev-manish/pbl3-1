import { Platform } from 'react-native';

export const COLORS = {
  primary: '#0F2C59', // Deep reassuring blue
  secondary: '#DAC0A3', // Premium gold/sand
  background: '#F8F0E5', // Warm light background
  surface: '#FFFFFF',
  text: '#1F2937',
  textLight: '#6B7280',
  success: '#10B981', // Safe
  warning: '#F59E0B', // Caution
  danger: '#EF4444', // Danger/SOS
  border: '#E5E7EB',
};

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SHADOWS = {
  small: Platform.select({
    web: {
      boxShadow: '0px 2px 6px rgba(0, 0, 0, 0.08)',
    },
    default: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
  }),
  medium: Platform.select({
    web: {
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.12)',
    },
    default: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
  }),
};
