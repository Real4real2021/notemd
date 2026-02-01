const tintColorLight = '#6366f1';
const tintColorDark = '#818cf8';

export const BrandColors = {
  primary: '#6366f1', // Indigo 500
  secondary: '#8b5cf6', // Violet 500
  accent: '#f43f5e', // Rose 500
  success: '#10b981', // Emerald 500
  warning: '#f59e0b', // Amber 500
  info: '#3b82f6', // Blue 500
};

export default {
  light: {
    text: '#1f2937', // Gray 800
    background: '#f8fafc', // Slate 50
    tint: tintColorLight,
    tabIconDefault: '#94a3b8', // Slate 400
    tabIconSelected: tintColorLight,
    card: '#ffffff',
    border: '#e2e8f0', // Slate 200
    notification: '#f43f5e',
  },
  dark: {
    text: '#f8fafc', // Slate 50
    background: '#0f172a', // Slate 900
    tint: tintColorDark,
    tabIconDefault: '#475569', // Slate 600
    tabIconSelected: tintColorDark,
    card: '#1e293b', // Slate 800
    border: '#334155', // Slate 700
    notification: '#f43f5e',
  },
};

