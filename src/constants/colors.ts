export const Colors = {
  // Primary brand
  primary: '#6C63FF',
  primaryDark: '#5A52D5',
  primaryLight: '#8E87FF',

  // Accent
  accent: '#FF6584',
  accentLight: '#FF8FA3',

  // Neutral
  white: '#FFFFFF',
  black: '#000000',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  border: '#E9ECEF',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6C757D',
  textMuted: '#ADB5BD',

  // Status
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
  info: '#17A2B8',

  // Map
  mapMarkerBorder: '#FFFFFF',
  mapMarkerShadow: 'rgba(0,0,0,0.3)',

  // Social
  online: '#28A745',
  offline: '#ADB5BD',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#6C63FF', '#FF6584'] as [string, string],
  gradientCool: ['#667eea', '#764ba2'] as [string, string],
  gradientWarm: ['#f093fb', '#f5576c'] as [string, string],
} as const;
