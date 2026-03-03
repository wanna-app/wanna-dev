export const colors = {
  primary: '#6C63FF',
  primaryDark: '#5A52E0',
  primaryLight: '#8B84FF',
  primaryPale: '#EBE9FF',

  secondary: '#FF6584',

  background: '#F8F7FF',
  white: '#FFFFFF',

  text: '#2D2D3A',
  textSecondary: '#8E8E93',
  textLight: '#C7C7CC',

  border: '#E5E5EA',
  borderLight: '#F2F2F7',

  success: '#34C759',
  danger: '#FF3B30',
  warning: '#FF9500',

  card: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.5)',

  // Category accent colors
  categories: {
    'Food & Dining':      { bg: '#FF6B6B', light: '#FFF0F0', emoji: '🍽️' },
    'Music & Concerts':   { bg: '#6C63FF', light: '#EBE9FF', emoji: '🎵' },
    'Outdoors & Adventure':{ bg: '#2ECC71', light: '#E8F8F0', emoji: '🥾' },
    'Arts & Culture':     { bg: '#E67E22', light: '#FEF5E7', emoji: '🎨' },
    'Gaming & Tech':      { bg: '#3498DB', light: '#EBF5FB', emoji: '🎮' },
    'Fitness & Sports':   { bg: '#E74C3C', light: '#FDEDEC', emoji: '🏋️' },
    'Books & Learning':   { bg: '#9B59B6', light: '#F5EEF8', emoji: '📚' },
    'Bars & Nightlife':   { bg: '#E91E63', light: '#FCE4EC', emoji: '🍺' },
    'Travel':             { bg: '#00BCD4', light: '#E0F7FA', emoji: '✈️' },
    'Movies & Shows':     { bg: '#FF5722', light: '#FBE9E7', emoji: '🎬' },
    'Other':              { bg: '#607D8B', light: '#ECEFF1', emoji: '✨' },
  },
};

export const getCategoryStyle = (category) =>
  colors.categories[category] || colors.categories['Other'];
