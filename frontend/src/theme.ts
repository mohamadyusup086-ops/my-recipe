// Palet warna & shadow sesuai referensi desain My Recipe (botanical green & clean white cards).
import { Platform } from 'react-native';

export const colors = {
  primary: '#2E7D32',
  primaryBright: '#43A047',
  primaryDark: '#1B5E20',
  primaryLight: '#E8F5E9',
  primarySoft: '#F1F8E9',
  accentMint: '#C8E6C9',
  background: '#F7FAF7',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F1',
  border: '#E2EAE2',
  text: '#1B241C',
  textSecondary: '#5A675C',
  textMuted: '#8B988D',
  danger: '#D32F2F',
  dangerLight: '#FFEBEE',
  warning: '#EF6C00',
  warningLight: '#FFF3E0',
  white: '#FFFFFF',
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const shadow = Platform.select({
  web: {
    boxShadow: '0px 4px 14px rgba(27, 94, 32, 0.08)',
  },
  default: {
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
});
