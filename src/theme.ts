import { useColorScheme } from 'react-native';

const light = {
  bg: '#F4F6FA', card: '#FFFFFF', text: '#0F172A', muted: '#64748B', border: '#E2E8F0',
  primary: '#0B3D91', primaryText: '#FFFFFF',
  good: '#15803D', warn: '#B45309', bad: '#B91C1C', neutral: '#334155',
  goodBg: '#DCFCE7', warnBg: '#FEF3C7', badBg: '#FEE2E2', neutralBg: '#E2E8F0',
};
const dark: typeof light = {
  bg: '#0B1120', card: '#131C2E', text: '#E2E8F0', muted: '#94A3B8', border: '#1E293B',
  primary: '#5B8DEF', primaryText: '#0B1120',
  good: '#4ADE80', warn: '#FBBF24', bad: '#F87171', neutral: '#CBD5E1',
  goodBg: '#14532D', warnBg: '#78350F', badBg: '#7F1D1D', neutralBg: '#1E293B',
};

export type Theme = typeof light;
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const ROLE_COLORS = {
  admin: '#7C3AED', hm: '#0B3D91', vp: '#0E7490', teacher: '#15803D', student: '#C2410C', parent: '#BE185D',
} as const;
