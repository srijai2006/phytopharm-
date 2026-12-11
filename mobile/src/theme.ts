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
};

export const LIGHT_COLORS: ThemeColors = {
  primary: '#059669',
  primaryDark: '#065F46',
  primarySoft: '#ECFDF5',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#475569',
  border: '#E2E8F0',
  inputBg: '#F1F5F9',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  safe: '#059669',
  safeSoft: '#ECFDF5',
};

export const DARK_COLORS: ThemeColors = {
  primary: '#10B981',
  primaryDark: '#34D399',
  primarySoft: '#064E3B',
  bg: '#0B1120',
  card: '#111827',
  text: '#F8FAFC',
  muted: '#94A3B8',
  border: '#1E293B',
  inputBg: '#1E293B',
  danger: '#F87171',
  dangerSoft: '#450A0A',
  warning: '#FBBF24',
  warningSoft: '#451A03',
  safe: '#34D399',
  safeSoft: '#064E3B',
};

export const COLORS = LIGHT_COLORS;

export function getThemeColors(darkMode: boolean): ThemeColors {
  return darkMode ? DARK_COLORS : LIGHT_COLORS;
}

export const sharedStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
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
    borderRadius: 14,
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
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.primarySoft,
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
});
