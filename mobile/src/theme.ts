import { StyleSheet } from 'react-native';

export type ThemeColors = {
  primary: string;
  primaryDark: string;
  primarySoft: string;
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  inputBg: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  safe: string;
  safeSoft: string;
  darkSurface: string;
};

export const LIGHT_COLORS: ThemeColors = {
  primary: '#1E7D5A',     // mint-600
  primaryDark: '#134232', // mint-900
  primarySoft: '#EFFAF5', // mint-50
  bg: '#F4F7F4',          // sage-50
  card: '#FFFFFF',
  text: '#263826',        // sage-900
  muted: '#558055',       // sage-500
  border: '#C7D9C7',      // sage-200
  inputBg: '#F4F7F4',     // sage-50
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  safe: '#19644A',        // mint-700
  safeSoft: '#D8F4E6',    // mint-100
  darkSurface: '#0F172A', // slate-900
};

export const DARK_COLORS: ThemeColors = {
  primary: '#2C9C72',     // mint-500
  primaryDark: '#81D4B2', // mint-300
  primarySoft: '#16503C', // mint-800
  bg: '#0F1C14',          // globals.css .dark --background
  card: '#142319',        // globals.css .glass-dark
  text: '#E3EBE3',        // globals.css .dark --foreground
  muted: '#A0BFA0',       // sage-300
  border: '#2D432D',      // sage-800
  inputBg: '#1E3326',
  danger: '#F87171',
  dangerSoft: '#450A0A',
  warning: '#FBBF24',
  warningSoft: '#451A03',
  safe: '#4DB98F',
  safeSoft: '#134232',
  darkSurface: '#09110C',
};

export const COLORS = LIGHT_COLORS;

export function getThemeColors(darkMode: boolean): ThemeColors {
  return darkMode ? DARK_COLORS : LIGHT_COLORS;
}

export const sharedStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    shadowColor: '#2D432D',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 12,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
