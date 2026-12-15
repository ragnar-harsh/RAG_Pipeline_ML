// src/redux/ThemeSlice.js
import { createSlice } from '@reduxjs/toolkit';

export const NEON = {
  green:  '#00ff88',
  cyan:   '#00e5ff',
  pink:   '#ff00e5',
  orange: '#ffaa00',
  red:    '#ff5c8a',
  darkGreen: '#079a22',
};

const initialState = {
  colors: NEON,
  // page -> accent key mapping (single source of truth per section)
  accents: {
    dashboard:        'darkGreen',
    llmModels:        'cyan',
    embeddingModels:  'pink',
    vectorDbs:        'green',
    users:            'orange',
    projects:         'cyan',
  },
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setAccent: (state, action) => {
      const { page, colorKey } = action.payload;
      state.accents[page] = colorKey;
    },
    setNeonColor: (state, action) => {
      const { key, value } = action.payload;
      state.colors[key] = value;
    },
  },
});

export const { setAccent, setNeonColor } = themeSlice.actions;

export default themeSlice.reducer;

/* ---------- selectors ---------- */
export const selectNeonColors = (state) => state.theme.colors;

export const selectNeonColor = (key) => (state) =>
  state.theme.colors[key] ?? '#ffffff';

export const selectPageAccent = (page) => (state) => {
  const key = state.theme.accents[page];
  return state.theme.colors[key] ?? state.theme.colors.green;
};