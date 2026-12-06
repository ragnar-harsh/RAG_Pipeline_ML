import { configureStore } from '@reduxjs/toolkit';
import projectsReducer from './ProjectSlice';
import agentReducer from './AgentSlice';

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
    agents: agentReducer,
  },
});