// src/redux/NavSlice.js
import { createSlice } from '@reduxjs/toolkit';

// Serializable nav item definitions — icons are referenced by key, not as JSX.
const NAV_ITEMS = [
  { id: 'dashboard',        label: 'Dashboard',        path: '/dashboard/Overview',           icon: 'dashboard', color: '#079a22' },
  { id: 'llm-models',       label: 'LLM Models',       path: '/dashboard/models/llm',         icon: 'smartToy',  color: '#00e5ff' },
  { id: 'embedding-models', label: 'Embedding Models', path: '/dashboard/models/embedding',   icon: 'memory',    color: '#ff00e5' },
  { id: 'vector-dbs',       label: 'Vector DBs',       path: '/dashboard/vector-dbs',         icon: 'storage',   color: '#00ff88' },
  { id: 'users',            label: 'Users',            path: '/dashboard/users',              icon: 'people',    color: '#ffaa00' },
  { id: 'projects',         label: 'Projects',         path: '/dashboard/projects',           icon: 'folderSpecial', color: '#00e5ff' },
];

const initialState = {
  items: NAV_ITEMS,
  // id of the currently active nav item (or null)
  activeId: null,
};

const navSlice = createSlice({
  name: 'nav',
  initialState,
  reducers: {
    // Set active item by id
    setActiveNav: (state, action) => {
      state.activeId = action.payload;
    },
    // Set active item by matching the current route path
    setActiveNavByPath: (state, action) => {
      const match = state.items.find((item) => item.path === action.payload);
      state.activeId = match ? match.id : null;
    },
    // Optional: add a new nav item dynamically
    addNavItem: (state, action) => {
      state.items.push(action.payload);
    },
    // Optional: remove a nav item by id
    removeNavItem: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    // Optional: update a nav item by id
    updateNavItem: (state, action) => {
      const { id, ...rest } = action.payload;
      const idx = state.items.findIndex((item) => item.id === id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...rest };
      }
    },
    // Reset to the default nav items
    resetNav: (state) => {
      state.items = NAV_ITEMS;
      state.activeId = null;
    },
  },
});

export const {
  setActiveNav,
  setActiveNavByPath,
  addNavItem,
  removeNavItem,
  updateNavItem,
  resetNav,
} = navSlice.actions;

export default navSlice.reducer;

/* ---------- selectors ---------- */
export const selectNavItems = (state) => state.nav.items;
export const selectActiveNavId = (state) => state.nav.activeId;

export const selectActiveNavItem = (state) =>
  state.nav.items.find((item) => item.id === state.nav.activeId) || null;

export const selectNavItemByPath = (path) => (state) =>
  state.nav.items.find((item) => item.path === path) || null;

export const selectNavItemById = (id) => (state) =>
  state.nav.items.find((item) => item.id === id) || null;