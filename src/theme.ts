export const semesterOSPalette = {
  tomato: { DEFAULT: '#fe4a49', 100: '#410000', 200: '#820101', 300: '#c30101', 400: '#fe0707', 500: '#fe4a49', 600: '#fe6d6d', 700: '#fe9191', 800: '#ffb6b6', 900: '#ffdada' },
  mustard: { DEFAULT: '#fed766', 100: '#473500', 200: '#8e6b01', 300: '#d5a001', 400: '#fec620', 500: '#fed766', 600: '#fee085', 700: '#ffe8a4', 800: '#fff0c2', 900: '#fff7e1' },
  pacific_blue: { DEFAULT: '#009fb7', 100: '#002025', 200: '#004049', 300: '#005f6e', 400: '#007f93', 500: '#009fb7', 600: '#00d8f9', 700: '#3be5ff', 800: '#7ceeff', 900: '#bef6ff' },
  ghost_white: { DEFAULT: '#f4f4f8', 100: '#26263c', 200: '#4c4c77', 300: '#7b7bab', 400: '#b7b7d1', 500: '#f4f4f8', 600: '#f5f5f9', 700: '#f8f8fa', 800: '#fafafc', 900: '#fdfdfd' },
  alabaster_grey: { DEFAULT: '#e6e6ea', 100: '#2a2a33', 200: '#545465', 300: '#818196', 400: '#b3b3c0', 500: '#e6e6ea', 600: '#ebebee', 700: '#f0f0f2', 800: '#f5f5f7', 900: '#fafafb' },
  prussian_blue: { DEFAULT: '#0b132b', 100: '#020409', 200: '#050812', 300: '#070c1b', 400: '#091024', 500: '#0b132b', 600: '#1e3475', 700: '#3154bd', 800: '#6f89da', 900: '#b7c4ec' }
} as const;
export const roles = {
  page: ['ghost_white-500', 'prussian_blue-300'], paper: ['ghost_white-900', 'prussian_blue-500'], panel: ['ghost_white-900', 'ghost_white-100'],
  ink: ['prussian_blue-500', 'ghost_white-500'], muted: ['alabaster_grey-200', 'alabaster_grey-400'], line: ['alabaster_grey-500', 'ghost_white-200'],
  primary: ['pacific_blue-300', 'pacific_blue-600'], onPrimary: ['ghost_white-900', 'prussian_blue-500'], link: ['prussian_blue-700', 'pacific_blue-700'],
  important: ['mustard-800', 'mustard-100'], onImportant: ['prussian_blue-500', 'mustard-800'], error: ['tomato-900', 'tomato-100'], onError: ['tomato-200', 'tomato-800'],
  os: ['prussian_blue-700', 'prussian_blue-800'], dcn: ['pacific_blue-300', 'pacific_blue-700'], fds: ['ghost_white-200', 'ghost_white-400'],
  esi: ['pacific_blue-400', 'pacific_blue-600'], dt: ['mustard-200', 'mustard-500'], dm: ['tomato-300', 'tomato-600']
};
