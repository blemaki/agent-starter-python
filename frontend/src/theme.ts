export const colors = {
  background: '#F0F4FF',    // Soft lavender-white
  primary: '#6B8FD4',       // Calm blue
  secondary: '#7EC8A4',     // Soft sage green
  accent: '#C4A8E0',        // Gentle purple
  surface: '#FFFFFF',
  surfaceAlt: '#E8F0FE',
  text: '#2C3A4A',
  textMuted: '#6B7C93',
  crisis: '#E57373',        // Muted red — crisis banner only
  success: '#81C995',
  error: '#E57373',
  border: '#D4DFFA',
};

export const typography = {
  heading1: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  heading2: { fontSize: 22, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 16, fontWeight: '400' as const, color: colors.text },
  bodyMuted: { fontSize: 16, fontWeight: '400' as const, color: colors.textMuted },
  caption: { fontSize: 13, fontWeight: '400' as const, color: colors.textMuted },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 16,
  lg: 24,
  full: 9999,
};
