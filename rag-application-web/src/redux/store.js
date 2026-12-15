import { configureStore } from '@reduxjs/toolkit';
import projectsReducer from './ProjectSlice';
import agentReducer from './AgentSlice';
import userReducer from './UserSlice';
import navReducer from './NavSlice';
import themeReducer from './ThemeSlice';

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
    agents: agentReducer,
    user: userReducer,
    nav: navReducer,
    theme: themeReducer,

  },
});